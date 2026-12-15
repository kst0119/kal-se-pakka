import React, { useState } from 'react';
import {
  History,
  CheckCircle2,
  Hourglass,
  RotateCcw,
  Search,
  Calendar,
  AlertCircle,
  Clock,
  Sparkles,
  Trash2,
  PlusCircle,
  Edit3,
  RefreshCw,
} from 'lucide-react';
import { useTask } from '../../context/TaskContext';
import { CategoryBadge, ImportanceBadge } from '../common/Badge';
import { formatDate } from '../../utils/dateUtils';
import Button from '../common/Button';
import { getInputClasses } from '../common/FormControls';

const EVENT_FILTERS = [
  'All',
  'Created',
  'Updated',
  'Completed',
  'Postponed',
  'Deleted',
  'Restored',
  'Reopened',
];

const EVENT_STYLES = {
  Created: {
    icon: PlusCircle,
    iconWrap: 'bg-coral-500/15 text-coral-600 dark:text-coral-400 border-coral-500/25',
    badge: 'bg-coral-500/15 text-coral-700 dark:text-coral-300',
  },
  Updated: {
    icon: Edit3,
    iconWrap: 'bg-cream-200 dark:bg-charcoal-800 text-charcoal-700 dark:text-cream-200 border-cream-300 dark:border-charcoal-700',
    badge: 'bg-cream-200 dark:bg-charcoal-750 text-charcoal-800 dark:text-cream-200',
  },
  Completed: {
    icon: CheckCircle2,
    iconWrap: 'bg-lime-500/15 text-lime-700 dark:text-lime-400 border-lime-500/25',
    badge: 'bg-lime-500/20 text-lime-800 dark:text-lime-300',
  },
  Postponed: {
    icon: Hourglass,
    iconWrap: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25',
    badge: 'bg-amber-500/20 text-amber-800 dark:text-amber-300',
  },
  Deleted: {
    icon: Trash2,
    iconWrap: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
    badge: 'bg-rose-500/20 text-rose-700 dark:text-rose-300',
  },
  Restored: {
    icon: RotateCcw,
    iconWrap: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
    badge: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300',
  },
  Reopened: {
    icon: RefreshCw,
    iconWrap: 'bg-coral-500/10 text-coral-600 dark:text-coral-400 border-coral-500/25',
    badge: 'bg-coral-500/15 text-coral-700 dark:text-coral-300',
  },
};

const TaskHistoryView = () => {
  const { tasks, trashedTasks, history, restoreTask, permanentDeleteTask } = useTask();
  const [section, setSection] = useState('activity'); // 'activity' | 'trash'
  const [filterAction, setFilterAction] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmPurgeId, setConfirmPurgeId] = useState(null);

  const completedCount = history.filter((h) => h.action === 'Completed').length;
  const postponedCount = history.filter((h) => h.action === 'Postponed').length;
  const deletedCount = history.filter((h) => h.action === 'Deleted').length;

  const activeTaskIds = new Set(tasks.map((t) => t.id));
  const trashedTaskIds = new Set(trashedTasks.map((t) => t.id));

  const filteredHistory = history.filter((item) => {
    if (filterAction !== 'All' && item.action !== filterAction) {
      return false;
    }
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchTitle = item.title?.toLowerCase().includes(q);
      const matchCat = item.category?.toLowerCase().includes(q);
      const matchReason = item.reason?.toLowerCase().includes(q);
      const matchNotes = item.notes?.toLowerCase().includes(q);
      const matchAction = item.action?.toLowerCase().includes(q);
      const matchFields = item.changedFields?.join(' ').toLowerCase().includes(q);
      if (!matchTitle && !matchCat && !matchReason && !matchNotes && !matchAction && !matchFields) {
        return false;
      }
    }
    return true;
  });

  const filteredTrash = trashedTasks.filter((task) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      task.title?.toLowerCase().includes(q) ||
      task.description?.toLowerCase().includes(q) ||
      task.category?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Banner */}
      <div className="rounded-3xl bg-white dark:bg-charcoal-850 border border-cream-300/80 dark:border-charcoal-750 p-6 shadow-card-light dark:shadow-card-dark">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-coral-500/10 border border-coral-500/20 text-coral-600 dark:text-coral-400 text-xs font-bold mb-2">
              <History className="w-3.5 h-3.5" />
              <span>Lifecycle Audit &amp; Soft-Delete Trash</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-charcoal-900 dark:text-cream-100 tracking-tight">
              Task History &amp; Trash
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-600 dark:text-charcoal-300 mt-1 max-w-2xl font-medium">
              Every creation, edit, completion, postponement, deletion, and restore is logged here.
              Deleted tasks wait safely in Trash until you restore or permanently remove them.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="px-3.5 py-2 rounded-xl bg-cream-50 dark:bg-charcoal-800 border border-cream-300 dark:border-charcoal-700 text-center min-w-[70px]">
              <div className="text-[10px] uppercase font-bold text-charcoal-500 dark:text-charcoal-400">
                Completed
              </div>
              <div className="text-lg font-black text-lime-600 dark:text-lime-400 font-mono">
                {completedCount}
              </div>
            </div>

            <div className="px-3.5 py-2 rounded-xl bg-cream-50 dark:bg-charcoal-800 border border-cream-300 dark:border-charcoal-700 text-center min-w-[70px]">
              <div className="text-[10px] uppercase font-bold text-charcoal-500 dark:text-charcoal-400">
                Postponed
              </div>
              <div className="text-lg font-black text-amber-500 font-mono">
                {postponedCount}
              </div>
            </div>

            <div className="px-3.5 py-2 rounded-xl bg-cream-50 dark:bg-charcoal-800 border border-cream-300 dark:border-charcoal-700 text-center min-w-[70px]">
              <div className="text-[10px] uppercase font-bold text-charcoal-500 dark:text-charcoal-400">
                Deleted
              </div>
              <div className="text-lg font-black text-rose-500 font-mono">
                {deletedCount}
              </div>
            </div>

            <div className="px-3.5 py-2 rounded-xl bg-cream-50 dark:bg-charcoal-800 border border-coral-500/30 text-center min-w-[70px]">
              <div className="text-[10px] uppercase font-bold text-coral-600 dark:text-coral-400">
                In Trash
              </div>
              <div className="text-lg font-black text-coral-600 dark:text-coral-400 font-mono">
                {trashedTasks.length}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section Switcher + Search + Filters */}
      <div className="bg-white dark:bg-charcoal-850 rounded-2xl border border-cream-300/80 dark:border-charcoal-750 p-4 shadow-card-light dark:shadow-card-dark space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Primary Section Tabs */}
          <div className="inline-flex p-1 rounded-xl bg-cream-200/80 dark:bg-charcoal-800 border border-cream-300 dark:border-charcoal-700 self-start">
            <button
              type="button"
              onClick={() => setSection('activity')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-coral-500 ${
                section === 'activity'
                  ? 'bg-coral-500 text-white shadow-sm'
                  : 'text-charcoal-600 dark:text-charcoal-300 hover:text-charcoal-950 dark:hover:text-white'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Activity Log ({history.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSection('trash')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-coral-500 ${
                section === 'trash'
                  ? 'bg-coral-500 text-white shadow-sm'
                  : 'text-charcoal-600 dark:text-charcoal-300 hover:text-charcoal-950 dark:hover:text-white'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Trash ({trashedTasks.length})</span>
            </button>
          </div>

          {/* Search */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-charcoal-400 dark:text-charcoal-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder={section === 'trash' ? 'Search Trash...' : 'Search activity history...'}
              aria-label={section === 'trash' ? 'Search trashed tasks' : 'Search activity history'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={getInputClasses({ className: 'pl-9 pr-3 py-2 text-xs font-medium' })}
            />
          </div>
        </div>

        {/* Event Type Filter Pills (Activity Log only) */}
        {section === 'activity' && (
          <div className="flex items-center gap-2 overflow-x-auto pt-2 border-t border-cream-200 dark:border-charcoal-800 pb-0.5">
            {EVENT_FILTERS.map((evType) => {
              const count =
                evType === 'All'
                  ? history.length
                  : history.filter((h) => h.action === evType).length;

              return (
                <button
                  key={evType}
                  type="button"
                  onClick={() => setFilterAction(evType)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-coral-500 cursor-pointer ${
                    filterAction === evType
                      ? 'bg-charcoal-900 dark:bg-cream-100 text-cream-100 dark:text-charcoal-900 shadow-sm'
                      : 'bg-cream-200/70 dark:bg-charcoal-800 text-charcoal-600 dark:text-charcoal-400 hover:text-charcoal-900 dark:hover:text-cream-200'
                  }`}
                >
                  {evType} ({count})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* SECTION A: TRASH */}
      {section === 'trash' ? (
        <div className="space-y-3">
          {filteredTrash.length === 0 ? (
            <div className="bg-white dark:bg-charcoal-850 rounded-2xl border border-cream-300/80 dark:border-charcoal-750 p-12 text-center shadow-card-light dark:shadow-card-dark">
              <div className="w-12 h-12 rounded-2xl bg-cream-200 dark:bg-charcoal-800 flex items-center justify-center mx-auto mb-3 text-xl">
                <span aria-hidden="true">✨</span>
              </div>
              <h3 className="text-base font-bold text-charcoal-900 dark:text-cream-100 mb-1">
                Trash is spotless
              </h3>
              <p className="text-xs text-charcoal-500 dark:text-charcoal-400 max-w-sm mx-auto">
                Deleted tasks are moved here instead of vanishing forever, so you can always bring them back.
              </p>
            </div>
          ) : (
            filteredTrash.map((task) => {
              const isConfirming = confirmPurgeId === task.id;
              return (
                <div
                  key={task.id}
                  className="card-hover bg-white dark:bg-charcoal-850 rounded-2xl border border-cream-300/80 dark:border-charcoal-750 p-4 sm:p-5 hover:border-coral-500/40 shadow-card-light dark:shadow-card-dark"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="p-2 rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/20 shrink-0 mt-0.5">
                        <Trash2 className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/15 text-rose-700 dark:text-rose-300">
                            In Trash
                          </span>
                          {task.category && <CategoryBadge category={task.category} />}
                          {task.importance && <ImportanceBadge importance={task.importance} />}
                        </div>
                        <h4 className="text-base font-bold text-charcoal-950 dark:text-cream-100 break-words">
                          {task.title}
                        </h4>
                        {task.description && (
                          <p className="mt-1 text-xs text-charcoal-600 dark:text-charcoal-300 line-clamp-2">
                            {task.description}
                          </p>
                        )}
                        <div className="mt-2 flex flex-wrap items-center gap-4 text-[11px] text-charcoal-500 dark:text-charcoal-400 font-medium">
                          {task.deadline && (
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-coral-500" />
                              Due: {formatDate(task.deadline)}
                            </span>
                          )}
                          {task.deletedAt && (
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              Deleted: {formatDate(task.deletedAt)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-cream-200 dark:border-charcoal-750 justify-end">
                      <Button
                        variant="lime"
                        size="sm"
                        icon={RotateCcw}
                        onClick={() => restoreTask(task)}
                      >
                        Restore
                      </Button>

                      {isConfirming ? (
                        <div className="flex items-center gap-1.5">
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={async () => {
                              await permanentDeleteTask(task.id);
                              setConfirmPurgeId(null);
                            }}
                          >
                            Confirm Purge
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setConfirmPurgeId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <Button
                          variant="danger"
                          size="sm"
                          icon={Trash2}
                          onClick={() => setConfirmPurgeId(task.id)}
                        >
                          Delete Forever
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
        /* SECTION B: ACTIVITY HISTORY LOG */
        <div className="space-y-3">
          {filteredHistory.length === 0 ? (
            <div className="bg-white dark:bg-charcoal-850 rounded-2xl border border-cream-300/80 dark:border-charcoal-750 p-12 text-center shadow-card-light dark:shadow-card-dark">
              <History className="w-8 h-8 text-charcoal-400 dark:text-charcoal-500 mx-auto mb-3" />
              <h3 className="text-base font-bold text-charcoal-900 dark:text-cream-100 mb-1">
                No activity records found
              </h3>
              <p className="text-xs text-charcoal-500 dark:text-charcoal-400">
                Created, updated, completed, postponed, deleted, restored, and reopened events appear here automatically.
              </p>
            </div>
          ) : (
            filteredHistory.map((item) => {
              const style = EVENT_STYLES[item.action] || EVENT_STYLES.Updated;
              const EventIcon = style.icon;

              const isInTrash = Boolean(item.taskId && trashedTaskIds.has(item.taskId));
              const activeTask = item.taskId ? tasks.find((t) => t.id === item.taskId) : null;
              const isActiveCompleted = Boolean(activeTask && activeTask.status === 'Completed');

              return (
                <div
                  key={item.id}
                  className="card-hover bg-white dark:bg-charcoal-850 rounded-2xl border border-cream-300/80 dark:border-charcoal-750 p-4 sm:p-5 hover:border-coral-500/40 shadow-card-light dark:shadow-card-dark hover:shadow-elevated"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className={`p-2 rounded-xl mt-0.5 shrink-0 border ${style.iconWrap}`}>
                        <EventIcon className="w-5 h-5" />
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${style.badge}`}>
                            {item.action}
                          </span>

                          {item.category && <CategoryBadge category={item.category} />}
                          {item.importance && <ImportanceBadge importance={item.importance} />}
                        </div>

                        <h4 className="text-base font-bold text-charcoal-900 dark:text-cream-100 break-words">
                          {item.title}
                        </h4>

                        {/* Updated fields metadata */}
                        {item.action === 'Updated' && item.changedFields && item.changedFields.length > 0 && (
                          <div className="mt-1.5 text-[11px] font-semibold text-charcoal-600 dark:text-charcoal-300">
                            Changed: <span className="font-mono text-coral-600 dark:text-coral-400">{item.changedFields.join(', ')}</span>
                          </div>
                        )}

                        {/* Postponement details */}
                        {item.action === 'Postponed' && item.reason && (
                          <div className="mt-2 text-xs text-amber-800 dark:text-amber-200 bg-amber-500/10 rounded-lg p-2.5 border border-amber-500/20 flex items-start gap-2">
                            <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-500" />
                            <div>
                              <span className="font-bold">Reason:</span> {item.reason}
                              {item.originalDeadline && item.newDeadline && (
                                <div className="text-[11px] text-amber-700 dark:text-amber-300 mt-0.5 font-mono font-medium">
                                  Shifted: {formatDate(item.originalDeadline)} → {formatDate(item.newDeadline)}
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Restored metadata */}
                        {item.action === 'Restored' && item.metadata?.restoredFrom && (
                          <div className="mt-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                            <Sparkles className="w-3 h-3" />
                            <span>
                              {item.metadata.restoredFrom === 'snapshot'
                                ? 'Recreated from deleted snapshot'
                                : 'Restored from Trash'}
                            </span>
                          </div>
                        )}

                        {/* Notes / description preview */}
                        {item.notes && (
                          <p className="mt-1 text-xs text-charcoal-600 dark:text-charcoal-300">
                            {item.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Right side: Timestamp & Contextual Action */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-cream-200 dark:border-charcoal-750 shrink-0">
                      <div className="flex items-center gap-1.5 text-xs text-charcoal-500 dark:text-charcoal-400 font-medium">
                        <Clock className="w-3.5 h-3.5 text-charcoal-400 dark:text-charcoal-500" />
                        <span>{formatDate(item.timestamp)}</span>
                      </div>

                      {item.action === 'Deleted' && isInTrash ? (
                        <Button
                          variant="lime"
                          size="sm"
                          icon={RotateCcw}
                          onClick={() => restoreTask(item)}
                          className="text-xs py-1"
                        >
                          Restore from Trash
                        </Button>
                      ) : item.action === 'Deleted' && !activeTaskIds.has(item.taskId) && item.taskSnapshot ? (
                        <Button
                          variant="outline"
                          size="sm"
                          icon={RotateCcw}
                          onClick={() => restoreTask(item)}
                          className="text-xs py-1"
                        >
                          Recreate Copy
                        </Button>
                      ) : item.action === 'Completed' && isActiveCompleted ? (
                        <Button
                          variant="outline"
                          size="sm"
                          icon={RotateCcw}
                          onClick={() => restoreTask(item)}
                          className="text-xs py-1"
                        >
                          Reopen Task
                        </Button>
                      ) : (
                        <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-cream-100 dark:bg-charcoal-800 text-charcoal-500 dark:text-charcoal-400 border border-cream-200 dark:border-charcoal-700">
                          {isInTrash ? 'In Trash' : activeTask ? 'Active' : 'Logged'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default TaskHistoryView;
