/**
 * TaskContext.jsx
 * 
 * Global Task Management, DSA Coordination, Activity History & Cloud Persistence Context.
 * Coordinates:
 *  1. Strict user-isolated Supabase Cloud Persistence (`public.tasks` w/ `deleted_at`, `task_events` w/ `metadata`, `notifications`).
 *  2. Guest / Demo Mode persistence in isolated `ksp_guest_*` LocalStorage keys.
 *  3. Soft deletion to Trash, restoration back to active queue, and permanent Trash purge.
 *  4. Full lifecycle activity history: Created, Updated, Completed, Postponed, Deleted, Restored, Reopened.
 *  5. In-memory DSA Coordinator: Hash Map for O(1) lookups and Custom Max Heap for priority queueing.
 *  6. Duplicate-operation protection and explicit cloud error handling without fake UI updates.
 */

import React, { createContext, useContext, useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { INITIAL_TASKS } from '../constants/initialTasks';
import { isDueToday } from '../utils/dateUtils';
import { TaskManager } from '../dsa/TaskManager.js';
import { calculatePriorityScore } from '../dsa/priorityCalculator.js';
import {
  calculateProductivityStats,
  getContextualHumorMessage,
  getCompletedVsPendingChartData,
  getCategoryChartData,
  getWeeklyProductivityChartData,
  getCompletionTrendChartData,
} from '../utils/analyticsCalculator.js';
import { useAuth } from './AuthContext';
import { taskService, EVENT_TYPE_LABELS, buildTaskEventMetadata } from '../services/taskService';
import { getReaction } from '../utils/reactions';

const TaskContext = createContext();

// Isolated Guest LocalStorage keys (never shared across authenticated Supabase accounts)
const GUEST_KEY_TASKS = 'ksp_guest_tasks_v1';
const GUEST_KEY_TRASH = 'ksp_guest_trash_v1';
const GUEST_KEY_HISTORY = 'ksp_guest_history_v1';
const GUEST_KEY_SEEDED = 'ksp_guest_seeded_v1';
const LEGACY_KEY_TASKS = 'kal_se_pakka_tasks_v1';

/**
 * Builds a unified activity event record matching `dbEventToAppEvent` shape.
 */
function createActivityEvent({ taskId, userId, eventType, task, extraMetadata = {}, id = null, timestamp = null }) {
  const normalizedType = String(eventType || 'UPDATED').toUpperCase();
  const metadata = buildTaskEventMetadata(task, {
    taskId: taskId || task?.id || null,
    ...extraMetadata,
  });

  return {
    id: id || `evt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    taskId: taskId || task?.id || null,
    userId: userId || null,
    eventType: normalizedType,
    action: EVENT_TYPE_LABELS[normalizedType] || normalizedType,
    title: metadata.title || task?.title || 'Task Activity',
    category: metadata.category || task?.category || null,
    importance: metadata.importance || task?.importance || null,
    reason: metadata.reason || null,
    originalDeadline: metadata.originalDeadline || null,
    newDeadline: metadata.newDeadline || null,
    changedFields: Array.isArray(metadata.changedFields) ? metadata.changedFields : null,
    notes: metadata.notes || null,
    taskSnapshot: metadata.snapshot || null,
    metadata,
    timestamp: timestamp || new Date().toISOString(),
  };
}

/**
 * Prepends an event while preventing duplicate IDs or identical rapid double-writes.
 */
function prependUniqueEvent(prevEvents, newEvent) {
  if (!newEvent) return prevEvents;
  const newTs = new Date(newEvent.timestamp).getTime();

  const isDuplicate = prevEvents.some((ev) => {
    if (ev.id && newEvent.id && ev.id === newEvent.id) return true;
    const sameTask = ev.taskId && newEvent.taskId && ev.taskId === newEvent.taskId;
    const sameType = ev.eventType === newEvent.eventType;
    const evTs = new Date(ev.timestamp).getTime();
    return sameTask && sameType && Math.abs(newTs - evTs) < 1000;
  });

  if (isDuplicate) return prevEvents;
  return [newEvent, ...prevEvents];
}

function dedupeEventsList(events = []) {
  const seenIds = new Set();
  const result = [];
  for (const ev of events) {
    if (!ev || !ev.id || seenIds.has(ev.id)) continue;
    seenIds.add(ev.id);
    result.push(ev);
  }
  return result;
}

export const TaskProvider = ({ children }) => {
  const { user } = useAuth();

  // Navigation tab state
  const [activeTab, setActiveTab] = useState('dashboard');

  // Search query (accessible globally from header/views)
  const [searchQuery, setSearchQuery] = useState('');

  // Toast notification state
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  // Modals state
  const [postponeModalTask, setPostponeModalTask] = useState(null);
  const [editModalTask, setEditModalTask] = useState(null);

  // Loading and synchronization state
  const [isLoadingTasks, setIsLoadingTasks] = useState(true);
  const [cloudSyncStatus, setCloudSyncStatus] = useState('idle'); // 'idle' | 'syncing' | 'synced' | 'local' | 'error'
  const [notifications, setNotifications] = useState([]);

  // Guards to prevent premature local writes and duplicate concurrent mutations
  const hasLoadedRef = useRef(false);
  const inFlightOpsRef = useRef(new Set());

  // Core DSA Coordinator: Encapsulates Hash Map and Custom Max Heap (active tasks ONLY)
  const taskManagerRef = useRef(new TaskManager());

  // Active tasks, soft-deleted Trash tasks, and chronological activity history
  const [tasks, setTasks] = useState([]);
  const [trashedTasks, setTrashedTasks] = useState([]);
  const [history, setHistory] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }

    if (!message) {
      setToast(null);
      return;
    }

    setToast({ message, type, id: Date.now() });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 4000);
  }, []);

  /**
   * Prepare initial college sample tasks with calculated priority scores.
   */
  const getSeededSampleTasks = () => {
    return INITIAL_TASKS.map((t) => {
      const priorityData = calculatePriorityScore(t);
      return {
        ...t,
        deletedAt: null,
        priority: priorityData.priorityScore,
        priorityData,
      };
    });
  };

  /**
   * Refresh notifications from Supabase for authenticated users.
   */
  const refreshCloudNotifications = useCallback(async (userId) => {
    if (!userId) return;
    const { notifications: userNotifs } = await taskService.fetchNotifications(userId);
    if (Array.isArray(userNotifs)) {
      setNotifications(userNotifs);
    }
  }, []);

  /**
   * Push a local notification in Guest Demo mode.
   */
  const pushGuestNotification = useCallback((title, message) => {
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        message,
        is_read: false,
        created_at: new Date().toISOString(),
      },
      ...prev.slice(0, 19),
    ]);
  }, []);

  /**
   * Guard wrapper preventing duplicate rapid invocations for the same task action.
   */
  const withOpLock = async (opKey, fn) => {
    if (inFlightOpsRef.current.has(opKey)) {
      return { success: false, duplicateBlocked: true };
    }
    inFlightOpsRef.current.add(opKey);
    try {
      return await fn();
    } finally {
      inFlightOpsRef.current.delete(opKey);
    }
  };

  /**
   * 1. Load User-Scoped Tasks, Trash & Activity History on Auth/Session Change
   * Immediately clears previous account state before fetching to prevent leakage.
   */
  useEffect(() => {
    let isMounted = true;
    hasLoadedRef.current = false;

    // Reset state immediately on account switch / logout
    setTasks([]);
    setTrashedTasks([]);
    setHistory([]);
    setNotifications([]);
    setPostponeModalTask(null);
    setEditModalTask(null);

    const loadTasksData = async () => {
      if (!user?.id) {
        if (isMounted) {
          setCloudSyncStatus('idle');
          setIsLoadingTasks(false);
        }
        return;
      }

      setIsLoadingTasks(true);

      // A) GUEST / DEMO MODE (isolated ksp_guest_* storage)
      if (user.isGuest) {
        setCloudSyncStatus('local');
        let localTasks = [];
        let localTrash = [];
        let localHistory = [];

        try {
          const alreadySeeded = localStorage.getItem(GUEST_KEY_SEEDED) === 'true';
          const savedTasks = localStorage.getItem(GUEST_KEY_TASKS);
          const savedTrash = localStorage.getItem(GUEST_KEY_TRASH);
          const savedHistory = localStorage.getItem(GUEST_KEY_HISTORY);

          if (savedTasks !== null) {
            localTasks = JSON.parse(savedTasks) || [];
          } else if (!alreadySeeded) {
            // Migrate legacy guest tasks if present, otherwise seed samples once
            const legacy = localStorage.getItem(LEGACY_KEY_TASKS);
            localTasks = legacy ? JSON.parse(legacy) : getSeededSampleTasks();
          }

          if (savedTrash !== null) {
            localTrash = JSON.parse(savedTrash) || [];
          }
          if (savedHistory !== null) {
            localHistory = JSON.parse(savedHistory) || [];
          }

          if (!alreadySeeded) {
            if (!Array.isArray(localTasks) || localTasks.length === 0) {
              localTasks = getSeededSampleTasks();
            }
            localStorage.setItem(GUEST_KEY_SEEDED, 'true');
            localStorage.setItem(GUEST_KEY_TASKS, JSON.stringify(localTasks));
            localStorage.setItem(GUEST_KEY_TRASH, JSON.stringify(localTrash));
            localStorage.setItem(GUEST_KEY_HISTORY, JSON.stringify(localHistory));
          }
        } catch (e) {
          console.warn('Could not read guest state from localStorage:', e);
        }

        if (isMounted) {
          setTasks((localTasks || []).filter((t) => !t.deletedAt));
          setTrashedTasks(localTrash || []);
          setHistory(dedupeEventsList(localHistory || []));
          hasLoadedRef.current = true;
          setIsLoadingTasks(false);
        }
        return;
      }

      // B) AUTHENTICATED SUPABASE USER (Cloud is single source of truth)
      setCloudSyncStatus('syncing');

      try {
        const [activeRes, trashRes, eventsRes, notifsRes] = await Promise.all([
          taskService.fetchUserTasks(user.id),
          taskService.fetchTrashedTasks(user.id),
          taskService.fetchTaskEvents(user.id),
          taskService.fetchNotifications(user.id),
        ]);

        if (!isMounted) return;

        if (activeRes.error || trashRes.error) {
          const errMsg = activeRes.error?.message || trashRes.error?.message || 'Cloud sync failed';
          console.error('[TaskContext] Cloud fetch error:', errMsg);
          setCloudSyncStatus('error');
          showToast(`Could not load tasks from Supabase: ${errMsg}`, 'warning');
          setIsLoadingTasks(false);
          return;
        }

        setTasks(activeRes.tasks || []);
        setTrashedTasks(trashRes.tasks || []);

        if (eventsRes.error) {
          console.warn('[TaskContext] Could not fetch task events:', eventsRes.error.message);
          setHistory([]);
        } else {
          setHistory(dedupeEventsList(eventsRes.events || []));
        }

        if (notifsRes.notifications) {
          setNotifications(notifsRes.notifications);
        }

        setCloudSyncStatus('synced');
        hasLoadedRef.current = true;
      } catch (err) {
        console.error('[TaskContext] Exception in loadTasksData:', err);
        if (isMounted) {
          setCloudSyncStatus('error');
          showToast(`Cloud sync error: ${err.message || 'Network unavailable'}`, 'warning');
        }
      } finally {
        if (isMounted) {
          setIsLoadingTasks(false);
        }
      }
    };

    loadTasksData();

    return () => {
      isMounted = false;
    };
  }, [user?.id, user?.isGuest, showToast]);

  // Clean up any pending toast timeout on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
        toastTimerRef.current = null;
      }
    };
  }, []);

  /**
   * 2. Build & synchronize single Hash Map + Max Heap instance per `tasks` change.
   * Soft-deleted tasks in `trashedTasks` are strictly excluded from active DSA structures.
   */
  const syncedTaskManager = useMemo(() => {
    const tm = new TaskManager();
    tm.setTasks(tasks);
    return tm;
  }, [tasks]);

  useEffect(() => {
    taskManagerRef.current = syncedTaskManager;
  }, [syncedTaskManager]);

  /**
   * 3. Persist Guest Mode state cleanly (including empty arrays when all tasks are deleted).
   */
  useEffect(() => {
    if (!hasLoadedRef.current || !user?.isGuest) return;
    try {
      localStorage.setItem(GUEST_KEY_TASKS, JSON.stringify(tasks));
    } catch (e) {
      console.error('Failed to persist guest tasks', e);
    }
  }, [tasks, user?.isGuest]);

  useEffect(() => {
    if (!hasLoadedRef.current || !user?.isGuest) return;
    try {
      localStorage.setItem(GUEST_KEY_TRASH, JSON.stringify(trashedTasks));
    } catch (e) {
      console.error('Failed to persist guest trash', e);
    }
  }, [trashedTasks, user?.isGuest]);

  useEffect(() => {
    if (!hasLoadedRef.current || !user?.isGuest) return;
    try {
      localStorage.setItem(GUEST_KEY_HISTORY, JSON.stringify(history));
    } catch (e) {
      console.error('Failed to persist guest history', e);
    }
  }, [history, user?.isGuest]);

  /**
   * Add a new task + log CREATED activity event.
   */
  const addTask = async (newTaskData) => {
    const trimmedTitle = newTaskData.title ? newTaskData.title.trim() : '';

    if (!trimmedTitle) {
      showToast('Task title is mandatory', 'warning');
      return { success: false, error: 'Task title is mandatory.' };
    }

    if (!user?.id) {
      showToast('Sign in or start Demo mode to save tasks.', 'warning');
      return { success: false, error: 'User session is required.' };
    }

    return withOpLock(`create:${trimmedTitle.toLowerCase()}`, async () => {
      const duplicate = tasks.find(
        (t) => t.status !== 'Completed' && t.title.trim().toLowerCase() === trimmedTitle.toLowerCase()
      );

      if (duplicate) {
        showToast(`A pending task with title "${trimmedTitle}" already exists!`, 'warning');
        return {
          success: false,
          error: 'A pending task with this title already exists. Please choose a distinct title.',
        };
      }

      const rawNewTask = {
        ...newTaskData,
        title: trimmedTitle,
        status: newTaskData.status || 'Pending',
        createdAt: new Date().toISOString(),
        postponedCount: 0,
        deletedAt: null,
        duration: parseFloat(newTaskData.duration) || 1.0,
      };

      const priorityData = calculatePriorityScore(rawNewTask);
      const taskWithPriority = {
        ...rawNewTask,
        priority: priorityData.priorityScore,
        priorityData,
      };

      // Authenticated Supabase flow: fail safely if cloud insert fails
      if (!user.isGuest) {
        const { task: createdCloudTask, event, error } = await taskService.createTask(
          taskWithPriority,
          user.id
        );

        if (error || !createdCloudTask) {
          const msg = error?.message || 'Database insert failed.';
          setCloudSyncStatus('error');
          showToast(`Failed to create task in cloud: ${msg}`, 'warning');
          return { success: false, error: msg };
        }

        const fullEnrichedTask = {
          ...createdCloudTask,
          notes: newTaskData.notes || '',
          priorityData,
        };

        const activityEvent =
          event ||
          createActivityEvent({
            taskId: fullEnrichedTask.id,
            userId: user.id,
            eventType: 'CREATED',
            task: fullEnrichedTask,
            extraMetadata: {
              priority: fullEnrichedTask.priority,
              notes: newTaskData.notes || null,
            },
          });

        setTasks((prev) => [fullEnrichedTask, ...prev]);
        setHistory((prev) => prependUniqueEvent(prev, activityEvent));
        setCloudSyncStatus('synced');
        refreshCloudNotifications(user.id);

        const reaction = getReaction('created');
        showToast(`${reaction} "${fullEnrichedTask.title}" added to Priority Queue!`, 'success');
        return { success: true, task: fullEnrichedTask };
      }

      // Guest Mode flow
      const guestTask = {
        ...taskWithPriority,
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        user_id: user.id,
      };

      const guestEvent = createActivityEvent({
        taskId: guestTask.id,
        userId: user.id,
        eventType: 'CREATED',
        task: guestTask,
        extraMetadata: {
          priority: guestTask.priority,
          notes: newTaskData.notes || null,
        },
      });

      setTasks((prev) => [guestTask, ...prev]);
      setHistory((prev) => prependUniqueEvent(prev, guestEvent));
      pushGuestNotification(
        'Task Created',
        `Task "${guestTask.title}" scheduled with Priority Score ${guestTask.priority}.`
      );

      const reaction = getReaction('created');
      showToast(`${reaction} "${guestTask.title}" added to Priority Queue!`, 'success');
      return { success: true, task: guestTask };
    });
  };

  /**
   * Edit/Update an existing task + log UPDATED (or COMPLETED/REOPENED) event.
   */
  const updateTask = async (id, updatedFields) => {
    const existingTask = tasks.find((t) => t.id === id);
    if (!existingTask || !user?.id) return { success: false, error: 'Task not found' };

    return withOpLock(`update:${id}`, async () => {
      const merged = { ...existingTask, ...updatedFields };

      if (updatedFields.title !== undefined) merged.title = updatedFields.title.trim();
      if (updatedFields.duration !== undefined) {
        merged.duration = parseFloat(updatedFields.duration) || 1.0;
      }

      const statusJustCompleted =
        updatedFields.status === 'Completed' && existingTask.status !== 'Completed';
      const statusJustReopened =
        updatedFields.status !== undefined &&
        updatedFields.status !== 'Completed' &&
        existingTask.status === 'Completed';

      if (statusJustCompleted) {
        merged.completedAt = updatedFields.completedAt || new Date().toISOString();
      } else if (statusJustReopened) {
        merged.completedAt = null;
      }

      const trackedKeys = [
        'title',
        'description',
        'category',
        'deadline',
        'importance',
        'duration',
        'status',
        'notes',
      ];
      const changedFields = trackedKeys.filter((k) => {
        if (updatedFields[k] === undefined) return false;
        return String(updatedFields[k] ?? '') !== String(existingTask[k] ?? '');
      });

      const priorityData = calculatePriorityScore(merged);
      const fullUpdatedTask = {
        ...merged,
        priority: priorityData.priorityScore,
        priorityData,
      };

      const eventType = statusJustCompleted
        ? 'COMPLETED'
        : statusJustReopened
        ? 'REOPENED'
        : 'UPDATED';

      const eventMetadata = {
        changedFields,
        previousStatus: existingTask.status,
        newStatus: fullUpdatedTask.status,
        notes: updatedFields.notes ?? existingTask.notes ?? null,
      };

      if (!user.isGuest) {
        const fieldsForDb = {
          ...updatedFields,
          priority: priorityData.priorityScore,
          ...(statusJustCompleted ? { completedAt: merged.completedAt } : {}),
          ...(statusJustReopened ? { completedAt: null } : {}),
        };

        const { task: updatedCloudTask, event, error } = await taskService.updateTask(
          id,
          fieldsForDb,
          user.id,
          { eventType, eventMetadata }
        );

        if (error || !updatedCloudTask) {
          const msg = error?.message || 'Database update failed.';
          setCloudSyncStatus('error');
          showToast(`Failed to update task: ${msg}`, 'warning');
          return { success: false, error: msg };
        }

        const syncedTask = {
          ...updatedCloudTask,
          notes: merged.notes || '',
          priorityData,
        };

        const activityEvent =
          event ||
          createActivityEvent({
            taskId: id,
            userId: user.id,
            eventType,
            task: syncedTask,
            extraMetadata: eventMetadata,
          });

        setTasks((prev) => prev.map((t) => (t.id === id ? syncedTask : t)));
        setHistory((prev) => prependUniqueEvent(prev, activityEvent));
        setCloudSyncStatus('synced');
        showToast('Task updated in cloud!', 'info');
        return { success: true, task: syncedTask };
      }

      const activityEvent = createActivityEvent({
        taskId: id,
        userId: user.id,
        eventType,
        task: fullUpdatedTask,
        extraMetadata: eventMetadata,
      });

      setTasks((prev) => prev.map((t) => (t.id === id ? fullUpdatedTask : t)));
      setHistory((prev) => prependUniqueEvent(prev, activityEvent));
      showToast('Task updated successfully!', 'info');
      return { success: true, task: fullUpdatedTask };
    });
  };

  /**
   * Soft-delete a task (moves to Trash, removes from active list/heap, logs DELETED).
   */
  const deleteTask = async (id) => {
    const taskToDelete = tasks.find((t) => t.id === id);
    if (!taskToDelete || !user?.id) return { success: false };

    return withOpLock(`delete:${id}`, async () => {
      if (!user.isGuest) {
        const { task: trashedCloudTask, event, error } = await taskService.softDeleteTask(
          id,
          user.id,
          taskToDelete
        );

        if (error || !trashedCloudTask) {
          const msg = error?.message || 'Database soft-delete failed.';
          setCloudSyncStatus('error');
          showToast(`Could not move task to Trash: ${msg}`, 'warning');
          return { success: false, error: msg };
        }

        const trashedItem = {
          ...taskToDelete,
          ...trashedCloudTask,
        };

        const activityEvent =
          event ||
          createActivityEvent({
            taskId: trashedItem.id,
            userId: user.id,
            eventType: 'DELETED',
            task: trashedItem,
            extraMetadata: {
              deletedAt: trashedItem.deletedAt,
              snapshot: trashedItem,
              notes: taskToDelete.notes || taskToDelete.description || 'Moved to Trash.',
            },
          });

        setTasks((prev) => prev.filter((t) => t.id !== id));
        setTrashedTasks((prev) => [trashedItem, ...prev.filter((t) => t.id !== id)]);
        setHistory((prev) => prependUniqueEvent(prev, activityEvent));
        setCloudSyncStatus('synced');

        showToast(`${getReaction('deleted')} "${taskToDelete.title}" moved to Trash.`, 'info');
        return { success: true };
      }

      const deletedAt = new Date().toISOString();
      const trashedItem = {
        ...taskToDelete,
        deletedAt,
      };

      const activityEvent = createActivityEvent({
        taskId: trashedItem.id,
        userId: user.id,
        eventType: 'DELETED',
        task: trashedItem,
        extraMetadata: {
          deletedAt,
          snapshot: trashedItem,
          notes: taskToDelete.notes || taskToDelete.description || 'Moved to Trash.',
        },
      });

      setTasks((prev) => prev.filter((t) => t.id !== id));
      setTrashedTasks((prev) => [trashedItem, ...prev.filter((t) => t.id !== id)]);
      setHistory((prev) => prependUniqueEvent(prev, activityEvent));

      showToast(`${getReaction('deleted')} "${taskToDelete.title}" moved to Trash.`, 'info');
      return { success: true };
    });
  };

  /**
   * Toggle task status between Completed and Pending + log COMPLETED or REOPENED.
   */
  const toggleTaskStatus = async (id) => {
    const target = tasks.find((t) => t.id === id);
    if (!target || !user?.id) return { success: false };

    return withOpLock(`toggle:${id}`, async () => {
      if (target.status === 'Completed') {
        const priorityData = calculatePriorityScore({ ...target, status: 'Pending' });

        if (!user.isGuest) {
          const { task: reopenedCloud, event, error } = await taskService.reopenTask(
            id,
            user.id,
            priorityData.priorityScore,
            { notes: 'Reopened to active queue.' }
          );

          if (error || !reopenedCloud) {
            const msg = error?.message || 'Database error.';
            setCloudSyncStatus('error');
            showToast(`Failed to reopen task: ${msg}`, 'warning');
            return { success: false, error: msg };
          }

          const reopened = {
            ...target,
            ...reopenedCloud,
            priorityData,
          };

          const activityEvent =
            event ||
            createActivityEvent({
              taskId: id,
              userId: user.id,
              eventType: 'REOPENED',
              task: reopened,
              extraMetadata: { notes: 'Reopened to active queue.' },
            });

          setTasks((prev) => prev.map((t) => (t.id === id ? reopened : t)));
          setHistory((prev) => prependUniqueEvent(prev, activityEvent));
          setCloudSyncStatus('synced');
          showToast(`Reopened "${target.title}" (Re-entered Max Heap Queue)`, 'info');
          return { success: true };
        }

        const reopened = {
          ...target,
          status: 'Pending',
          completedAt: null,
          priority: priorityData.priorityScore,
          priorityData,
        };

        const activityEvent = createActivityEvent({
          taskId: id,
          userId: user.id,
          eventType: 'REOPENED',
          task: reopened,
          extraMetadata: { notes: 'Reopened to active queue.' },
        });

        setTasks((prev) => prev.map((t) => (t.id === id ? reopened : t)));
        setHistory((prev) => prependUniqueEvent(prev, activityEvent));
        showToast(`Reopened "${target.title}" (Re-entered Max Heap Queue)`, 'info');
        return { success: true };
      }

      // Mark Completed
      const completedAt = new Date().toISOString();

      if (!user.isGuest) {
        const { task: completedCloud, event, error } = await taskService.completeTask(
          id,
          user.id,
          target.title,
          { notes: target.notes || 'Marked as completed.' }
        );

        if (error || !completedCloud) {
          const msg = error?.message || 'Database error.';
          setCloudSyncStatus('error');
          showToast(`Failed to complete task: ${msg}`, 'warning');
          return { success: false, error: msg };
        }

        const completed = {
          ...target,
          ...completedCloud,
        };

        const activityEvent =
          event ||
          createActivityEvent({
            taskId: id,
            userId: user.id,
            eventType: 'COMPLETED',
            task: completed,
            extraMetadata: { completedAt, notes: target.notes || 'Marked as completed.' },
          });

        setTasks((prev) => prev.map((t) => (t.id === id ? completed : t)));
        setHistory((prev) => prependUniqueEvent(prev, activityEvent));
        setCloudSyncStatus('synced');
        refreshCloudNotifications(user.id);

        const reaction = getReaction('completed');
        showToast(`${reaction} Completed "${target.title}"! 🎉`, 'celebrate');
        return { success: true };
      }

      const completed = {
        ...target,
        status: 'Completed',
        completedAt,
      };

      const activityEvent = createActivityEvent({
        taskId: id,
        userId: user.id,
        eventType: 'COMPLETED',
        task: completed,
        extraMetadata: { completedAt, notes: target.notes || 'Marked as completed.' },
      });

      setTasks((prev) => prev.map((t) => (t.id === id ? completed : t)));
      setHistory((prev) => prependUniqueEvent(prev, activityEvent));
      pushGuestNotification(
        'Task Completed 🎉',
        `Great focus! "${target.title}" marked as completed.`
      );

      const reaction = getReaction('completed');
      showToast(`${reaction} Completed "${target.title}"! 🎉`, 'celebrate');
      return { success: true };
    });
  };

  /**
   * Postpone task + update priority + log POSTPONED event with original/new deadlines and reason.
   */
  const postponeTask = async (id, newDeadline, reason = 'Rescheduled') => {
    const task = tasks.find((t) => t.id === id);
    if (!task || !user?.id) return { success: false };

    return withOpLock(`postpone:${id}`, async () => {
      const oldDeadline = task.deadline;
      const postponedCount = (task.postponedCount || 0) + 1;

      const updatedTaskPreview = {
        ...task,
        deadline: newDeadline,
        status: 'Pending',
        postponedCount,
        notes: reason ? `${task.notes ? task.notes + ' | ' : ''}Postponed: ${reason}` : task.notes,
      };
      const priorityData = calculatePriorityScore(updatedTaskPreview);

      if (!user.isGuest) {
        const { task: persistedCloud, event, error } = await taskService.postponeTask({
          taskId: id,
          newDeadline,
          postponedCount,
          userId: user.id,
          taskTitle: task.title,
          newPriority: priorityData.priorityScore,
          originalDeadline: oldDeadline,
          reason,
        });

        if (error || !persistedCloud) {
          const msg = error?.message || 'Database error.';
          setCloudSyncStatus('error');
          showToast(`Failed to postpone task: ${msg}`, 'warning');
          return { success: false, error: msg };
        }

        const postponedTask = {
          ...persistedCloud,
          notes: updatedTaskPreview.notes,
          priorityData,
        };

        const activityEvent =
          event ||
          createActivityEvent({
            taskId: id,
            userId: user.id,
            eventType: 'POSTPONED',
            task: postponedTask,
            extraMetadata: {
              originalDeadline: oldDeadline,
              newDeadline,
              reason,
              postponedCount,
            },
          });

        setTasks((prev) => prev.map((t) => (t.id === id ? postponedTask : t)));
        setHistory((prev) => prependUniqueEvent(prev, activityEvent));
        setCloudSyncStatus('synced');
        refreshCloudNotifications(user.id);

        const reaction = getReaction('postponed');
        showToast(`${reaction} Postponed with delay tax. Priority recalculated.`, 'warning');
        setPostponeModalTask(null);
        return { success: true };
      }

      const postponedTask = {
        ...updatedTaskPreview,
        priority: priorityData.priorityScore,
        priorityData,
      };

      const activityEvent = createActivityEvent({
        taskId: id,
        userId: user.id,
        eventType: 'POSTPONED',
        task: postponedTask,
        extraMetadata: {
          originalDeadline: oldDeadline,
          newDeadline,
          reason,
          postponedCount,
        },
      });

      setTasks((prev) => prev.map((t) => (t.id === id ? postponedTask : t)));
      setHistory((prev) => prependUniqueEvent(prev, activityEvent));
      pushGuestNotification(
        'Task Postponed ⏳',
        `"${task.title}" postponed (${reason}). Priority recalculated.`
      );

      const reaction = getReaction('postponed');
      showToast(`${reaction} Postponed with delay tax. Priority recalculated.`, 'warning');
      setPostponeModalTask(null);
      return { success: true };
    });
  };

  /**
   * Restore a soft-deleted task from Trash (or reopen a Completed task, or recreate from snapshot if purged).
   * Preserves original task ID/ownership for Trash restores and logs a RESTORED activity event.
   */
  const restoreTask = async (targetItem) => {
    if (!targetItem || !user?.id) return { success: false };

    const targetTaskId = targetItem.taskId || targetItem.id;
    const trashedMatch = trashedTasks.find((t) => t.id === targetTaskId);
    const activeMatch = tasks.find((t) => t.id === targetTaskId);

    // 1. Soft-deleted task still in Trash -> restore exact task back to active list
    if (trashedMatch) {
      return withOpLock(`restore:${trashedMatch.id}`, async () => {
        const priorityData = calculatePriorityScore({ ...trashedMatch, deletedAt: null });

        if (!user.isGuest) {
          const { task: restoredCloud, event, error } = await taskService.restoreTaskFromTrash(
            trashedMatch.id,
            user.id,
            priorityData.priorityScore
          );

          if (error || !restoredCloud) {
            const msg = error?.message || 'Could not restore task from Trash.';
            setCloudSyncStatus('error');
            showToast(`Restore failed: ${msg}`, 'warning');
            return { success: false, error: msg };
          }

          const restoredTask = {
            ...trashedMatch,
            ...restoredCloud,
            deletedAt: null,
            priorityData,
          };

          const activityEvent =
            event ||
            createActivityEvent({
              taskId: restoredTask.id,
              userId: user.id,
              eventType: 'RESTORED',
              task: restoredTask,
              extraMetadata: {
                restoredFrom: 'trash',
                notes: 'Restored from Trash to active schedule.',
              },
            });

          setTrashedTasks((prev) => prev.filter((t) => t.id !== trashedMatch.id));
          setTasks((prev) => [restoredTask, ...prev.filter((t) => t.id !== restoredTask.id)]);
          setHistory((prev) => prependUniqueEvent(prev, activityEvent));
          setCloudSyncStatus('synced');
          refreshCloudNotifications(user.id);

          showToast(`Restored "${restoredTask.title}" from Trash! ♻️`, 'success');
          return { success: true, task: restoredTask };
        }

        const restoredTask = {
          ...trashedMatch,
          deletedAt: null,
          priority: priorityData.priorityScore,
          priorityData,
        };

        const activityEvent = createActivityEvent({
          taskId: restoredTask.id,
          userId: user.id,
          eventType: 'RESTORED',
          task: restoredTask,
          extraMetadata: {
            restoredFrom: 'trash',
            notes: 'Restored from Trash to active schedule.',
          },
        });

        setTrashedTasks((prev) => prev.filter((t) => t.id !== trashedMatch.id));
        setTasks((prev) => [restoredTask, ...prev.filter((t) => t.id !== restoredTask.id)]);
        setHistory((prev) => prependUniqueEvent(prev, activityEvent));
        pushGuestNotification(
          'Task Restored ♻️',
          `"${restoredTask.title}" was restored from Trash.`
        );

        showToast(`Restored "${restoredTask.title}" from Trash! ♻️`, 'success');
        return { success: true, task: restoredTask };
      });
    }

    // 2. Task is already active in `tasks`
    if (activeMatch) {
      if (targetItem.action === 'Completed' && activeMatch.status === 'Completed') {
        return toggleTaskStatus(activeMatch.id);
      }
      showToast(`"${activeMatch.title}" is already in your active schedule.`, 'info');
      return { success: false };
    }

    // 3. Task was permanently purged from Trash -> recreate from snapshot and log RESTORED
    const snapshot = targetItem.taskSnapshot;
    if (!snapshot) {
      showToast('Original task snapshot is no longer available.', 'warning');
      return { success: false };
    }

    return withOpLock(`recreate:${targetItem.id}`, async () => {
      const candidateTitle = snapshot.title || targetItem.title || 'Restored Task';
      const duplicateTitle = tasks.some(
        (t) => t.status !== 'Completed' && t.title.trim().toLowerCase() === candidateTitle.trim().toLowerCase()
      );
      const finalTitle = duplicateTitle ? `${candidateTitle} (Restored)` : candidateTitle;

      const rawRestored = {
        title: finalTitle,
        description: snapshot.description || targetItem.notes || 'Restored from archive snapshot.',
        category: snapshot.category || targetItem.category || 'Other',
        deadline: snapshot.deadline || new Date(Date.now() + 86400000).toISOString().slice(0, 16),
        importance: snapshot.importance || targetItem.importance || 'Medium',
        duration: snapshot.duration || 1.5,
        status: 'Pending',
        postponedCount: snapshot.postponedCount || 0,
        deletedAt: null,
        createdAt: new Date().toISOString(),
      };

      const priorityData = calculatePriorityScore(rawRestored);
      const enriched = {
        ...rawRestored,
        priority: priorityData.priorityScore,
        priorityData,
      };

      if (!user.isGuest) {
        const res = await taskService.createTask(enriched, user.id, {
          eventType: 'RESTORED',
          eventMetadata: {
            restoredFrom: 'snapshot',
            notes: 'Recreated from deleted history snapshot.',
          },
        });
        if (res.error || !res.task) {
          setCloudSyncStatus('error');
          showToast(`Failed to restore snapshot: ${res.error?.message || 'Database error'}`, 'warning');
          return { success: false };
        }
        const restoredCloud = { ...res.task, priorityData };
        const restoreEvent =
          res.event ||
          createActivityEvent({
            taskId: restoredCloud.id,
            userId: user.id,
            eventType: 'RESTORED',
            task: restoredCloud,
            extraMetadata: {
              restoredFrom: 'snapshot',
              notes: 'Recreated from deleted history snapshot.',
            },
          });
        setTasks((prev) => [restoredCloud, ...prev]);
        setHistory((prev) => prependUniqueEvent(prev, restoreEvent));
        setCloudSyncStatus('synced');
        refreshCloudNotifications(user.id);
        showToast(`Restored "${restoredCloud.title}" from archive snapshot! ♻️`, 'success');
        return { success: true, task: restoredCloud };
      }

      const guestRestored = {
        ...enriched,
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        user_id: user.id,
      };
      const restoreEvent = createActivityEvent({
        taskId: guestRestored.id,
        userId: user.id,
        eventType: 'RESTORED',
        task: guestRestored,
        extraMetadata: {
          restoredFrom: 'snapshot',
          notes: 'Recreated from deleted history snapshot.',
        },
      });
      setTasks((prev) => [guestRestored, ...prev]);
      setHistory((prev) => prependUniqueEvent(prev, restoreEvent));
      showToast(`Restored "${guestRestored.title}" from archive snapshot! ♻️`, 'success');
      return { success: true, task: guestRestored };
    });
  };

  /**
   * Permanently delete a task from Trash (retains historical task_events audit records).
   */
  const permanentDeleteTask = async (taskId) => {
    const target = trashedTasks.find((t) => t.id === taskId);
    if (!target || !user?.id) return { success: false };

    return withOpLock(`purge:${taskId}`, async () => {
      if (!user.isGuest) {
        const { success, error } = await taskService.permanentDeleteTask(taskId, user.id);
        if (!success || error) {
          setCloudSyncStatus('error');
          showToast(`Could not permanently delete task: ${error?.message || 'Database error'}`, 'warning');
          return { success: false, error: error?.message };
        }
        setCloudSyncStatus('synced');
      }

      setTrashedTasks((prev) => prev.filter((t) => t.id !== taskId));
      showToast(`"${target.title}" permanently removed from Trash. Activity log preserved.`, 'info');
      return { success: true };
    });
  };

  /**
   * Reset sample college tasks (user-triggered action in Sidebar).
   */
  const resetToSampleData = async () => {
    if (!user?.id) return;
    setIsLoadingTasks(true);
    const seeded = getSeededSampleTasks();

    if (!user.isGuest) {
      try {
        for (const t of tasks) {
          await taskService.softDeleteTask(t.id, user.id, t);
        }
        for (const sample of seeded) {
          await taskService.createTask(sample, user.id);
        }
        const [activeRes, trashRes, eventsRes] = await Promise.all([
          taskService.fetchUserTasks(user.id),
          taskService.fetchTrashedTasks(user.id),
          taskService.fetchTaskEvents(user.id),
        ]);
        if (!activeRes.error) setTasks(activeRes.tasks);
        if (!trashRes.error) setTrashedTasks(trashRes.tasks);
        if (!eventsRes.error) setHistory(dedupeEventsList(eventsRes.events));
        setCloudSyncStatus('synced');
        showToast('Sample tasks seeded into your Supabase account!', 'info');
      } catch (e) {
        console.warn('Cloud reset warning:', e);
        setCloudSyncStatus('error');
        showToast('Failed to seed sample tasks to cloud.', 'warning');
      } finally {
        setIsLoadingTasks(false);
      }
      return;
    }

    setTasks(seeded);
    setTrashedTasks([]);
    localStorage.setItem(GUEST_KEY_SEEDED, 'true');
    showToast('Reset to college sample tasks successfully!', 'info');
    setIsLoadingTasks(false);
  };

  /**
   * Manually trigger one-time migration of Guest LocalStorage tasks to authenticated Supabase account.
   */
  const migrateLocalData = async () => {
    if (!user?.id || user.isGuest) {
      showToast('Sign in with a Supabase account to migrate local tasks to the cloud.', 'info');
      return;
    }

    let localTasks = [];
    try {
      const guestSaved = localStorage.getItem(GUEST_KEY_TASKS);
      const legacySaved = localStorage.getItem(LEGACY_KEY_TASKS);
      const raw = guestSaved || legacySaved;
      if (raw) localTasks = JSON.parse(raw);
    } catch (e) {}

    if (!Array.isArray(localTasks) || localTasks.length === 0) {
      showToast('No local tasks found to migrate.', 'info');
      return;
    }

    setIsLoadingTasks(true);
    const result = await taskService.migrateLocalTasks(localTasks, user.id);

    if (result.error) {
      setCloudSyncStatus('error');
      showToast(`Migration error: ${result.error.message}`, 'warning');
    } else if (result.alreadyMigrated) {
      showToast('Local tasks were already migrated for this account.', 'info');
    } else {
      const [activeRes, eventsRes] = await Promise.all([
        taskService.fetchUserTasks(user.id),
        taskService.fetchTaskEvents(user.id),
      ]);
      if (!activeRes.error) setTasks(activeRes.tasks);
      if (!eventsRes.error) setHistory(dedupeEventsList(eventsRes.events));
      setCloudSyncStatus('synced');
      showToast(`Successfully migrated ${result.migratedCount} tasks to Supabase!`, 'success');
    }
    setIsLoadingTasks(false);
  };

  // Constant-time Hash Map task getter (active tasks)
  const getTaskById = useCallback(
    (id) => syncedTaskManager.getTask(id),
    [syncedTaskManager]
  );

  // Core task stats, Heap recommendation & categorical charts (recomputed only when `tasks` change)
  const taskCoreStats = useMemo(() => {
    const productivityStats = calculateProductivityStats(tasks);
    const todayTasks = tasks.filter((t) => isDueToday(t.deadline));
    const topHeapTask = syncedTaskManager.getHighestPriorityTask();

    let recommendationReason = '';
    if (topHeapTask) {
      const pd = topHeapTask.priorityData || calculatePriorityScore(topHeapTask);
      recommendationReason =
        pd.reason || `Extracted by Max Heap root with Priority Score ${topHeapTask.priority}.`;
    }

    const humorMessage = getContextualHumorMessage(productivityStats);
    const completedVsPending = getCompletedVsPendingChartData(tasks);
    const category = getCategoryChartData(tasks);
    const syncStatus = syncedTaskManager.verifySynchronization();

    return {
      ...productivityStats,
      todayTasks,
      recommendedTask: topHeapTask,
      recommendationReason,
      humorMessage,
      completedVsPending,
      category,
      syncStatus,
      heapPendingCount: syncedTaskManager.getPendingCount(),
    };
  }, [tasks, syncedTaskManager]);

  // Weekly & cumulative completion velocity charts (recomputed when `tasks` or `history` change)
  const timelineCharts = useMemo(() => {
    return {
      weekly: getWeeklyProductivityChartData(tasks, history),
      trend: getCompletionTrendChartData(tasks, history),
    };
  }, [tasks, history]);

  const stats = useMemo(() => {
    return {
      ...taskCoreStats,
      chartData: {
        completedVsPending: taskCoreStats.completedVsPending,
        category: taskCoreStats.category,
        weekly: timelineCharts.weekly,
        trend: timelineCharts.trend,
      },
    };
  }, [taskCoreStats, timelineCharts]);

  /**
   * Mark a notification as read.
   */
  const markNotificationAsRead = useCallback(
    async (notifId) => {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notifId ? { ...n, is_read: true } : n))
      );
      if (user?.id && !user.isGuest) {
        await taskService.markNotificationRead(notifId);
      }
    },
    [user?.id, user?.isGuest]
  );

  /**
   * Mark all unread notifications as read.
   */
  const markAllNotificationsAsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    if (user?.id && !user.isGuest) {
      await taskService.markAllNotificationsRead(user.id);
    }
  }, [user?.id, user?.isGuest]);

  const unreadNotificationCount = useMemo(
    () => notifications.filter((n) => !n.is_read).length,
    [notifications]
  );

  const value = useMemo(
    () => ({
      tasks,
      trashedTasks,
      history,
      activeTab,
      setActiveTab,
      searchQuery,
      setSearchQuery,
      toast,
      showToast,
      postponeModalTask,
      setPostponeModalTask,
      editModalTask,
      setEditModalTask,
      addTask,
      updateTask,
      deleteTask,
      restoreTask,
      permanentDeleteTask,
      toggleTaskStatus,
      postponeTask,
      resetToSampleData,
      migrateLocalData,
      getTaskById,
      taskManager: syncedTaskManager,
      stats,
      isLoadingTasks,
      cloudSyncStatus,
      notifications,
      unreadNotificationCount,
      markNotificationAsRead,
      markAllNotificationsAsRead,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      tasks,
      trashedTasks,
      history,
      activeTab,
      searchQuery,
      toast,
      showToast,
      postponeModalTask,
      editModalTask,
      getTaskById,
      syncedTaskManager,
      stats,
      isLoadingTasks,
      cloudSyncStatus,
      notifications,
      unreadNotificationCount,
      markNotificationAsRead,
      markAllNotificationsAsRead,
    ]
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
};

export const useTask = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTask must be used within a TaskProvider');
  }
  return context;
};
