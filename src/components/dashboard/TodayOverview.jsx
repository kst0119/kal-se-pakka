import React from 'react';
import { Calendar, CheckCircle2, Circle, Clock, ArrowRight, Plus, Edit3 } from 'lucide-react';
import { useTask } from '../../context/TaskContext';
import Card from '../common/Card';
import { CategoryBadge, ImportanceBadge } from '../common/Badge';
import { formatTimeOnly, isDueToday, isOverdue } from '../../utils/dateUtils';
import Button from '../common/Button';

const TodayOverview = () => {
  const { tasks, toggleTaskStatus, setEditModalTask, setActiveTab } = useTask();

  const todayTasks = tasks.filter((t) => isDueToday(t.deadline));
  const pendingCount = tasks.filter((t) => t.status !== 'Completed').length;

  return (
    <Card className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-cream-200 dark:border-charcoal-800 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-coral-500/10 text-coral-500">
            <Calendar className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-extrabold text-charcoal-950 dark:text-white text-base">
              Today&apos;s Schedule
            </h3>
            <p className="text-xs text-charcoal-500 dark:text-charcoal-400 font-medium">
              {todayTasks.length} task{todayTasks.length === 1 ? '' : 's'} due today
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('tasks')}
          className="group link-underline text-xs text-coral-600 dark:text-coral-400 font-extrabold gap-1 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-coral-500 rounded cursor-pointer"
        >
          <span>View all</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </button>
      </div>

      {/* Task list or Empty state */}
      <div className="flex-1 space-y-2.5 overflow-y-auto max-h-[360px] pr-1">
        {todayTasks.length === 0 ? (
          <div className="h-48 flex flex-col items-center justify-center text-center p-4">
            <div className="w-12 h-12 rounded-2xl bg-cream-200 dark:bg-charcoal-800 flex items-center justify-center text-xl mb-2.5">
              <span aria-hidden="true">☕</span>
            </div>
            <p className="text-sm font-bold text-charcoal-950 dark:text-cream-100">
              Nothing due today
            </p>
            <p className="text-xs text-charcoal-500 dark:text-charcoal-400 mt-1 max-w-xs font-medium leading-relaxed">
              {pendingCount > 0
                ? `You still have ${pendingCount} upcoming task${pendingCount === 1 ? '' : 's'} in your backlog—great time to get ahead.`
                : 'Your schedule is clear. Add a new goal or study block whenever you are ready.'}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3.5"
              icon={Plus}
              onClick={() => setActiveTab('add-task')}
            >
              Add Task for Today
            </Button>
          </div>
        ) : (
          todayTasks.map((task) => {
            const isCompleted = task.status === 'Completed';
            const taskOverdue = isOverdue(task.deadline, task.status);

            return (
              <div
                key={task.id}
                className={`
                  group flex items-start justify-between gap-3 p-3.5 rounded-xl border transition-all duration-200
                  ${
                    isCompleted
                      ? 'bg-cream-100/50 dark:bg-charcoal-900/40 border-cream-200 dark:border-charcoal-800 opacity-65'
                      : taskOverdue
                      ? 'bg-white dark:bg-charcoal-850 border-rose-500/35 hover:border-rose-500/60 shadow-sm'
                      : 'bg-white dark:bg-charcoal-850 border-cream-200 dark:border-charcoal-750 hover:border-coral-500/40 shadow-sm'
                  }
                `}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => toggleTaskStatus(task.id)}
                    aria-label={isCompleted ? `Reopen ${task.title}` : `Mark ${task.title} done`}
                    className="mt-0.5 text-charcoal-400 hover:text-coral-500 transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-coral-500 rounded cursor-pointer"
                    title={isCompleted ? 'Reopen task' : 'Mark as done'}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-lime-500" />
                    ) : (
                      <Circle className="w-5 h-5 group-hover:text-coral-500" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs sm:text-sm font-bold truncate ${
                        isCompleted
                          ? 'line-through text-charcoal-400 dark:text-charcoal-500'
                          : 'text-charcoal-950 dark:text-cream-50'
                      }`}
                    >
                      {task.title}
                    </p>

                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <CategoryBadge category={task.category} />
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-mono font-bold ${
                          taskOverdue
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-coral-600 dark:text-coral-400'
                        }`}
                      >
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        {formatTimeOnly(task.deadline)}
                        {taskOverdue ? ' (Late)' : ''}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <ImportanceBadge importance={task.importance} />
                  <button
                    type="button"
                    onClick={() => setEditModalTask(task)}
                    aria-label={`Edit ${task.title}`}
                    title="Edit task"
                    className="p-1.5 rounded-lg text-charcoal-400 hover:text-charcoal-900 dark:hover:text-white hover:bg-cream-200 dark:hover:bg-charcoal-750 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-coral-500 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
};

export default TodayOverview;
