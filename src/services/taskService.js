/**
 * taskService.js
 * 
 * Reusable Supabase Cloud Task Persistence & Activity History Service for KAL SE PAKKA.
 * Provides real database CRUD operations using approved schema:
 *  - Active / Trashed task queries (`tasks.deleted_at`)
 *  - Soft delete, Trash restore, and permanent Trash purge (`ON DELETE SET NULL` preserves events)
 *  - Structured activity events in `public.task_events` with `metadata` JSONB
 *  - Notifications in `public.notifications`
 *  - Safe one-time LocalStorage migration
 * 
 * Security & Invariants:
 *  - Scoped to authenticated user session (`user_id`).
 *  - Enforces database status constraints ('pending', 'completed').
 *  - Never weakens RLS or exposes service-role keys.
 */

import { supabase, isSupabaseConfigured } from '../lib/supabase.js';

export const EVENT_TYPE_LABELS = {
  CREATED: 'Created',
  UPDATED: 'Updated',
  COMPLETED: 'Completed',
  POSTPONED: 'Postponed',
  DELETED: 'Deleted',
  RESTORED: 'Restored',
  REOPENED: 'Reopened',
};

/**
 * Builds normalized JSONB metadata stored alongside task_events.
 */
export function buildTaskEventMetadata(task, extra = {}) {
  const base = task
    ? {
        taskId: task.id || null,
        title: task.title || 'Untitled Task',
        category: task.category || 'Other',
        importance: task.importance || 'Medium',
        deadline: task.deadline || null,
        duration: task.duration || 1.0,
        status: task.status || 'Pending',
      }
    : {};

  return {
    ...base,
    ...extra,
  };
}

/**
 * Maps a Supabase Database `tasks` row to an Application Task object.
 */
export const dbTaskToAppTask = (dbTask) => {
  if (!dbTask) return null;

  return {
    id: dbTask.id,
    user_id: dbTask.user_id,
    title: dbTask.title || '',
    description: dbTask.description || '',
    category: dbTask.category || 'Other',
    deadline: dbTask.deadline,
    importance: dbTask.importance || 'Medium',
    duration:
      typeof dbTask.estimated_effort === 'number'
        ? dbTask.estimated_effort
        : parseFloat(dbTask.estimated_effort) || 1.0,
    status: dbTask.status === 'completed' ? 'Completed' : 'Pending',
    priority:
      typeof dbTask.priority_score === 'number'
        ? dbTask.priority_score
        : parseFloat(dbTask.priority_score) || 0,
    postponedCount: dbTask.postponed_count || 0,
    createdAt: dbTask.created_at,
    updatedAt: dbTask.updated_at,
    completedAt: dbTask.completed_at || null,
    deletedAt: dbTask.deleted_at || null,
  };
};

/**
 * Maps an Application Task object to a Supabase Database `tasks` row.
 */
export const appTaskToDbTask = (appTask, userId) => {
  const dbRecord = {
    title: appTask.title ? appTask.title.trim() : '',
    description: appTask.description || '',
    category: appTask.category || 'Other',
    deadline: appTask.deadline,
    importance: appTask.importance || 'Medium',
    estimated_effort: parseFloat(appTask.duration) || 1.0,
    status: appTask.status === 'Completed' ? 'completed' : 'pending',
    priority_score: typeof appTask.priority === 'number' ? appTask.priority : 0,
    postponed_count: appTask.postponedCount || 0,
  };

  if (userId) {
    dbRecord.user_id = userId;
  }
  if (appTask.completedAt) {
    dbRecord.completed_at = appTask.completedAt;
  }
  if (appTask.deletedAt !== undefined) {
    dbRecord.deleted_at = appTask.deletedAt;
  }

  return dbRecord;
};

/**
 * Maps a Supabase `task_events` row to a unified Application Activity Event object.
 */
export const dbEventToAppEvent = (dbEvent) => {
  if (!dbEvent) return null;

  const metadata =
    dbEvent.metadata && typeof dbEvent.metadata === 'object' ? dbEvent.metadata : {};
  const rawType = String(dbEvent.event_type || 'UPDATED').toUpperCase();

  return {
    id: dbEvent.id,
    taskId: dbEvent.task_id || metadata.taskId || metadata.snapshot?.id || null,
    userId: dbEvent.user_id || null,
    eventType: rawType,
    action: EVENT_TYPE_LABELS[rawType] || rawType,
    title: metadata.title || metadata.snapshot?.title || 'Task Activity',
    category: metadata.category || metadata.snapshot?.category || null,
    importance: metadata.importance || metadata.snapshot?.importance || null,
    reason: metadata.reason || null,
    originalDeadline: metadata.originalDeadline || null,
    newDeadline: metadata.newDeadline || null,
    changedFields: Array.isArray(metadata.changedFields) ? metadata.changedFields : null,
    notes: metadata.notes || null,
    taskSnapshot: metadata.snapshot || null,
    metadata,
    timestamp: dbEvent.created_at,
  };
};

export const taskService = {
  /**
   * Fetches all ACTIVE (non-deleted) tasks belonging to the authenticated user.
   */
  async fetchUserTasks(userId) {
    if (!isSupabaseConfigured) {
      return { tasks: [], error: new Error('Supabase is not configured.') };
    }
    if (!userId) {
      return { tasks: [], error: new Error('Authenticated user ID is required.') };
    }

    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', userId)
        .is('deleted_at', null)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[taskService.fetchUserTasks] Error:', error.message);
        return { tasks: [], error };
      }

      return { tasks: (data || []).map(dbTaskToAppTask), error: null };
    } catch (err) {
      console.error('[taskService.fetchUserTasks] Unexpected exception:', err);
      return { tasks: [], error: err };
    }
  },

  /**
   * Fetches all SOFT-DELETED (Trash) tasks belonging to the authenticated user.
   */
  async fetchTrashedTasks(userId) {
    if (!isSupabaseConfigured) {
      return { tasks: [], error: new Error('Supabase is not configured.') };
    }
    if (!userId) {
      return { tasks: [], error: new Error('Authenticated user ID is required.') };
    }

    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', userId)
        .not('deleted_at', 'is', null)
        .order('deleted_at', { ascending: false });

      if (error) {
        console.error('[taskService.fetchTrashedTasks] Error:', error.message);
        return { tasks: [], error };
      }

      return { tasks: (data || []).map(dbTaskToAppTask), error: null };
    } catch (err) {
      console.error('[taskService.fetchTrashedTasks] Unexpected exception:', err);
      return { tasks: [], error: err };
    }
  },

  /**
   * Inserts a new task into `public.tasks` and logs a CREATED (or custom) event with metadata.
   */
  async createTask(taskData, userId, options = {}) {
    if (!isSupabaseConfigured) {
      return { task: null, event: null, error: new Error('Supabase is not configured.') };
    }
    if (!userId) {
      return { task: null, event: null, error: new Error('Authenticated user ID is required.') };
    }

    try {
      const dbPayload = appTaskToDbTask({ ...taskData, deletedAt: null }, userId);

      const { data, error } = await supabase
        .from('tasks')
        .insert(dbPayload)
        .select()
        .single();

      if (error) {
        console.error('[taskService.createTask] Error:', error.message);
        return { task: null, event: null, error };
      }

      const createdTask = dbTaskToAppTask(data);
      const eventType = options.eventType || 'CREATED';
      const { event } = await this.logTaskEvent({
        taskId: createdTask.id,
        userId,
        eventType,
        metadata: buildTaskEventMetadata(createdTask, {
          priority: createdTask.priority,
          notes: taskData.notes || null,
          ...(options.eventMetadata || {}),
        }),
      });

      this.createNotification({
        userId,
        title: eventType === 'RESTORED' ? 'Task Restored ♻️' : 'Task Created',
        message:
          eventType === 'RESTORED'
            ? `"${createdTask.title}" was restored from archive snapshot.`
            : `Task "${createdTask.title}" scheduled with Priority Score ${createdTask.priority}.`,
      }).catch((e) => console.warn('Could not record notification:', e.message));

      return { task: createdTask, event, error: null };
    } catch (err) {
      console.error('[taskService.createTask] Unexpected exception:', err);
      return { task: null, event: null, error: err };
    }
  },

  /**
   * Updates an existing task in `public.tasks`.
   * Pass `{ skipEventLog: true }` when invoked by specialized lifecycle methods
   * (completeTask, reopenTask, postponeTask) to prevent duplicate UPDATED events.
   */
  async updateTask(taskId, updatedFields, userId, options = {}) {
    if (!isSupabaseConfigured) {
      return { task: null, event: null, error: new Error('Supabase is not configured.') };
    }
    if (!userId) {
      return { task: null, event: null, error: new Error('Authenticated user ID is required.') };
    }

    try {
      const patch = {
        updated_at: new Date().toISOString(),
      };

      if (updatedFields.title !== undefined) patch.title = updatedFields.title.trim();
      if (updatedFields.description !== undefined) patch.description = updatedFields.description;
      if (updatedFields.category !== undefined) patch.category = updatedFields.category;
      if (updatedFields.deadline !== undefined) patch.deadline = updatedFields.deadline;
      if (updatedFields.importance !== undefined) patch.importance = updatedFields.importance;
      if (updatedFields.duration !== undefined) {
        patch.estimated_effort = parseFloat(updatedFields.duration) || 1.0;
      }
      if (updatedFields.status !== undefined) {
        patch.status = updatedFields.status === 'Completed' ? 'completed' : 'pending';
      }
      if (updatedFields.priority !== undefined) {
        patch.priority_score = updatedFields.priority;
      }
      if (updatedFields.completedAt !== undefined) {
        patch.completed_at = updatedFields.completedAt;
      }
      if (updatedFields.postponedCount !== undefined) {
        patch.postponed_count = updatedFields.postponedCount;
      }
      if (updatedFields.deletedAt !== undefined) {
        patch.deleted_at = updatedFields.deletedAt;
      }

      const { data, error } = await supabase
        .from('tasks')
        .update(patch)
        .eq('id', taskId)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) {
        console.error('[taskService.updateTask] Error:', error.message);
        return { task: null, event: null, error };
      }

      const updatedTask = dbTaskToAppTask(data);
      let event = null;

      if (!options.skipEventLog) {
        const res = await this.logTaskEvent({
          taskId,
          userId,
          eventType: options.eventType || 'UPDATED',
          metadata: buildTaskEventMetadata(updatedTask, options.eventMetadata || {}),
        });
        event = res.event;
      }

      return { task: updatedTask, event, error: null };
    } catch (err) {
      console.error('[taskService.updateTask] Unexpected exception:', err);
      return { task: null, event: null, error: err };
    }
  },

  /**
   * Marks a task as completed with timestamp and logs a COMPLETED event.
   */
  async completeTask(taskId, userId, taskTitle = 'Task', extraMetadata = {}) {
    const completedAt = new Date().toISOString();
    const result = await this.updateTask(
      taskId,
      {
        status: 'Completed',
        completedAt,
      },
      userId,
      { skipEventLog: true }
    );

    if (result.error || !result.task) {
      return result;
    }

    const { event } = await this.logTaskEvent({
      taskId,
      userId,
      eventType: 'COMPLETED',
      metadata: buildTaskEventMetadata(result.task, {
        completedAt,
        ...extraMetadata,
      }),
    });

    this.createNotification({
      userId,
      title: 'Task Completed 🎉',
      message: `Great focus! "${taskTitle}" marked as completed and cleared from priority queue.`,
    }).catch((e) => console.warn('Could not record notification:', e.message));

    return { task: result.task, event, error: null };
  },

  /**
   * Reopens a completed task back to pending status and logs a REOPENED event.
   */
  async reopenTask(taskId, userId, priorityScore, extraMetadata = {}) {
    const result = await this.updateTask(
      taskId,
      {
        status: 'Pending',
        completedAt: null,
        priority: priorityScore,
      },
      userId,
      { skipEventLog: true }
    );

    if (result.error || !result.task) {
      return result;
    }

    const { event } = await this.logTaskEvent({
      taskId,
      userId,
      eventType: 'REOPENED',
      metadata: buildTaskEventMetadata(result.task, extraMetadata),
    });

    return { task: result.task, event, error: null };
  },

  /**
   * Postpones a task to a new deadline, increments postponement count, and logs POSTPONED.
   */
  async postponeTask({
    taskId,
    newDeadline,
    postponedCount,
    userId,
    taskTitle = 'Task',
    newPriority,
    originalDeadline = null,
    reason = 'Rescheduled',
  }) {
    const result = await this.updateTask(
      taskId,
      {
        deadline: newDeadline,
        status: 'Pending',
        postponedCount,
        priority: newPriority,
      },
      userId,
      { skipEventLog: true }
    );

    if (result.error || !result.task) {
      return result;
    }

    const { event } = await this.logTaskEvent({
      taskId,
      userId,
      eventType: 'POSTPONED',
      metadata: buildTaskEventMetadata(result.task, {
        originalDeadline,
        newDeadline,
        reason,
        postponedCount,
      }),
    });

    this.createNotification({
      userId,
      title: 'Task Postponed ⏳',
      message: `"${taskTitle}" postponed. Delay count incremented to ${postponedCount}. Priority recalculated.`,
    }).catch((e) => console.warn('Could not record notification:', e.message));

    return { task: result.task, event, error: null };
  },

  /**
   * Soft-deletes a task by setting `deleted_at` (moves task to Trash).
   * Preserves all existing `task_events` and logs a DELETED event with snapshot metadata.
   */
  async softDeleteTask(taskId, userId, taskSnapshot = null) {
    if (!isSupabaseConfigured) {
      return { task: null, event: null, error: new Error('Supabase is not configured.') };
    }
    if (!userId) {
      return { task: null, event: null, error: new Error('Authenticated user ID is required.') };
    }

    try {
      const deletedAt = new Date().toISOString();

      const { data, error } = await supabase
        .from('tasks')
        .update({
          deleted_at: deletedAt,
          updated_at: deletedAt,
        })
        .eq('id', taskId)
        .eq('user_id', userId)
        .is('deleted_at', null)
        .select()
        .single();

      if (error) {
        console.error('[taskService.softDeleteTask] Error:', error.message);
        return { task: null, event: null, error };
      }

      const deletedTask = dbTaskToAppTask(data);
      const snapshot = taskSnapshot ? { ...taskSnapshot, deletedAt } : deletedTask;

      const { event } = await this.logTaskEvent({
        taskId,
        userId,
        eventType: 'DELETED',
        metadata: buildTaskEventMetadata(deletedTask, {
          deletedAt,
          snapshot,
          notes: taskSnapshot?.notes || taskSnapshot?.description || 'Moved to Trash.',
        }),
      });

      return { task: deletedTask, event, error: null };
    } catch (err) {
      console.error('[taskService.softDeleteTask] Unexpected exception:', err);
      return { task: null, event: null, error: err };
    }
  },

  /**
   * Restores a soft-deleted task from Trash (`deleted_at = null`) and logs RESTORED.
   */
  async restoreTaskFromTrash(taskId, userId, newPriority = undefined) {
    if (!isSupabaseConfigured) {
      return { task: null, event: null, error: new Error('Supabase is not configured.') };
    }
    if (!userId) {
      return { task: null, event: null, error: new Error('Authenticated user ID is required.') };
    }

    try {
      const patch = {
        deleted_at: null,
        updated_at: new Date().toISOString(),
      };
      if (typeof newPriority === 'number') {
        patch.priority_score = newPriority;
      }

      const { data, error } = await supabase
        .from('tasks')
        .update(patch)
        .eq('id', taskId)
        .eq('user_id', userId)
        .not('deleted_at', 'is', null)
        .select()
        .single();

      if (error) {
        console.error('[taskService.restoreTaskFromTrash] Error:', error.message);
        return { task: null, event: null, error };
      }

      const restoredTask = dbTaskToAppTask(data);
      const { event } = await this.logTaskEvent({
        taskId: restoredTask.id,
        userId,
        eventType: 'RESTORED',
        metadata: buildTaskEventMetadata(restoredTask, {
          restoredFrom: 'trash',
          notes: 'Restored from Trash to active schedule.',
        }),
      });

      this.createNotification({
        userId,
        title: 'Task Restored ♻️',
        message: `"${restoredTask.title}" was restored from Trash back to your active schedule.`,
      }).catch((e) => console.warn('Could not record notification:', e.message));

      return { task: restoredTask, event, error: null };
    } catch (err) {
      console.error('[taskService.restoreTaskFromTrash] Unexpected exception:', err);
      return { task: null, event: null, error: err };
    }
  },

  /**
   * Permanently deletes a task ONLY from Trash (`deleted_at IS NOT NULL`).
   * Does NOT delete `task_events`: DB foreign key ON DELETE SET NULL keeps audit history intact.
   */
  async permanentDeleteTask(taskId, userId) {
    if (!isSupabaseConfigured) {
      return { success: false, error: new Error('Supabase is not configured.') };
    }
    if (!userId) {
      return { success: false, error: new Error('Authenticated user ID is required.') };
    }

    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId)
        .eq('user_id', userId)
        .not('deleted_at', 'is', null);

      if (error) {
        console.error('[taskService.permanentDeleteTask] Error:', error.message);
        return { success: false, error };
      }

      return { success: true, error: null };
    } catch (err) {
      console.error('[taskService.permanentDeleteTask] Unexpected exception:', err);
      return { success: false, error: err };
    }
  },

  /**
   * Backwards-compatible alias performing safe soft deletion.
   */
  async deleteTask(taskId, userId, taskSnapshot = null) {
    const result = await this.softDeleteTask(taskId, userId, taskSnapshot);
    return {
      success: Boolean(result.task) && !result.error,
      task: result.task,
      event: result.event,
      error: result.error,
    };
  },

  /**
   * Logs a task activity event to `public.task_events` with JSONB metadata.
   */
  async logTaskEvent({ taskId, userId, eventType, metadata = {} }) {
    if (!isSupabaseConfigured || !userId) return { success: false, event: null, error: null };

    try {
      const safeMetadata = {
        ...(metadata && typeof metadata === 'object' ? metadata : {}),
        taskId: taskId || metadata?.taskId || null,
      };

      const { data, error } = await supabase
        .from('task_events')
        .insert({
          task_id: taskId || null,
          user_id: userId,
          event_type: eventType,
          metadata: safeMetadata,
        })
        .select()
        .single();

      if (error) {
        console.warn('[taskService.logTaskEvent] Error:', error.message);
        return { success: false, event: null, error };
      }

      return { success: true, event: dbEventToAppEvent(data), error: null };
    } catch (err) {
      return { success: false, event: null, error: err };
    }
  },

  /**
   * Dispatches an in-app student notification into `public.notifications`.
   */
  async createNotification({ userId, title, message }) {
    if (!isSupabaseConfigured || !userId) return { success: false, error: null };

    try {
      const { error } = await supabase.from('notifications').insert({
        user_id: userId,
        title,
        message,
        is_read: false,
      });

      return { success: !error, error };
    } catch (err) {
      return { success: false, error: err };
    }
  },

  /**
   * Fetches chronological task activity events for the authenticated user.
   */
  async fetchTaskEvents(userId, limit = 100) {
    if (!isSupabaseConfigured || !userId) return { events: [], error: null };

    try {
      const { data, error } = await supabase
        .from('task_events')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('[taskService.fetchTaskEvents] Error:', error.message);
        return { events: [], error };
      }

      return {
        events: (data || []).map(dbEventToAppEvent).filter(Boolean),
        error: null,
      };
    } catch (err) {
      console.error('[taskService.fetchTaskEvents] Unexpected exception:', err);
      return { events: [], error: err };
    }
  },

  /**
   * Fetches user notifications from `public.notifications`.
   */
  async fetchNotifications(userId) {
    if (!isSupabaseConfigured || !userId) return { notifications: [], error: null };

    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(20);

      return { notifications: data || [], error };
    } catch (err) {
      return { notifications: [], error: err };
    }
  },

  /**
   * Marks a notification as read.
   */
  async markNotificationRead(notifId) {
    if (!isSupabaseConfigured) return { success: false, error: null };

    try {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notifId);

      return { success: !error, error };
    } catch (err) {
      return { success: false, error: err };
    }
  },

  /**
   * Marks all unread notifications as read for the user.
   */
  async markAllNotificationsRead(userId) {
    if (!isSupabaseConfigured || !userId) return { success: false, error: null };

    try {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', userId)
        .eq('is_read', false);

      return { success: !error, error };
    } catch (err) {
      return { success: false, error: err };
    }
  },

  /**
   * Performs a safe, one-time migration of LocalStorage tasks to Supabase.
   * Prevents duplicate imports by tracking a user-specific migration flag.
   */
  async migrateLocalTasks(localTasks = [], userId) {
    if (!isSupabaseConfigured || !userId) {
      return { migratedCount: 0, error: new Error('Cannot migrate: missing auth session.') };
    }

    const migrationKey = `ksp_migrated_${userId}`;
    const alreadyMigrated = localStorage.getItem(migrationKey);

    if (alreadyMigrated === 'true') {
      return { migratedCount: 0, error: null, alreadyMigrated: true };
    }

    if (!Array.isArray(localTasks) || localTasks.length === 0) {
      localStorage.setItem(migrationKey, 'true');
      return { migratedCount: 0, error: null, alreadyMigrated: false };
    }

    try {
      const recordsToInsert = localTasks.map((t) => appTaskToDbTask({ ...t, deletedAt: null }, userId));

      const { data, error } = await supabase
        .from('tasks')
        .insert(recordsToInsert)
        .select();

      if (error) {
        console.error('[taskService.migrateLocalTasks] Error:', error.message);
        return { migratedCount: 0, error, alreadyMigrated: false };
      }

      localStorage.setItem(migrationKey, 'true');

      const migratedTasks = (data || []).map(dbTaskToAppTask);
      for (const task of migratedTasks) {
        await this.logTaskEvent({
          taskId: task.id,
          userId,
          eventType: 'CREATED',
          metadata: buildTaskEventMetadata(task, { source: 'local_migration' }),
        });
      }

      this.createNotification({
        userId,
        title: 'Local Tasks Migrated ☁️',
        message: `Successfully migrated ${migratedTasks.length} local tasks to your Supabase cloud storage!`,
      }).catch(() => {});

      return {
        migratedCount: migratedTasks.length,
        migratedTasks,
        error: null,
        alreadyMigrated: false,
      };
    } catch (err) {
      console.error('[taskService.migrateLocalTasks] Exception:', err);
      return { migratedCount: 0, error: err, alreadyMigrated: false };
    }
  },
};
