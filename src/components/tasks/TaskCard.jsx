import React from 'react';
import { Calendar, Clock, CheckCircle2, Circle, Trash2, Hourglass, Zap, Edit3 } from 'lucide-react';
import { CategoryBadge, ImportanceBadge, StatusBadge } from '../common/Badge';
import { formatDate, getRelativeTimeDescription, isOverdue } from '../../utils/dateUtils';
import { useTask } from '../../context/TaskContext';

const TaskCard = ({ task }) => {
  const { toggleTaskStatus, deleteTask, setPostponeModalTask, setEditModalTask } = useTask();
  const isCompleted = task.status === 'Completed';
  const taskOverdue = isOverdue(task.deadline, task.status);

  return (
    <article
      className={`
        card-hover group relative flex flex-col justify-between rounded-2xl p-5 border transition-all duration-200
        ${
          isCompleted
            ? 'bg-cream-100/60 dark:bg-charcoal-900/50 border-cream-200 dark:border-charcoal-800 opacity-70'
            : taskOverdue
            ? 'bg-white dark:bg-charcoal-850 border-rose-500/40 shadow-card-light dark:shadow-card-dark hover:border-rose-500 hover:shadow-elevated'
            : 'bg-white dark:bg-charcoal-850 border-cream-300/80 dark:border-charcoal-750 shadow-card-light dark:shadow-card-dark hover:border-coral-500/50 hover:shadow-elevated'
        }
      `}
    >
      <div>
        {/* Top Metadata Row */}
        <div className="flex items-start justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <CategoryBadge category={task.category} />
            <ImportanceBadge importance={task.importance} />
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {task.priority !== undefined && !isCompleted && (
              <span
                className="inline-flex items-center gap-1 text-[11px] font-mono font-black px-2 py-0.5 rounded-lg bg-lime-400 text-charcoal-950 shadow-sm"
                title="Priority Score: 0.5×Urgency + 0.3×Importance + 0.2×Effort"
              >
                <Zap className="w-3 h-3 text-charcoal-950" aria-hidden="true" />
                <span>{task.priority.toFixed(1)}</span>
              </span>
            )}
            <StatusBadge status={task.status} isOverdue={taskOverdue} />
          </div>
        </div>

        {/* Task Title & Description */}
        <div className="flex items-start gap-3 mb-3">
          <button
            type="button"
            onClick={() => toggleTaskStatus(task.id)}
            aria-label={isCompleted ? `Mark ${task.title} as pending` : `Mark ${task.title} as completed`}
            className="mt-0.5 text-charcoal-400 hover:text-coral-500 dark:hover:text-coral-400 transition-colors duration-150 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-coral-500 rounded cursor-pointer"
            title={isCompleted ? 'Mark Pending' : 'Mark Completed'}
          >
            {isCompleted ? (
              <CheckCircle2 className="w-5 h-5 text-lime-500" />
            ) : (
              <Circle className="w-5 h-5 group-hover:text-coral-500" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <h3
              className={`text-base font-extrabold tracking-tight leading-snug break-words ${
                isCompleted
                  ? 'line-through text-charcoal-400 dark:text-charcoal-500'
                  : 'text-charcoal-950 dark:text-white'
              }`}
            >
              {task.title}
            </h3>

            {task.description && (
              <p className="mt-1.5 text-xs text-charcoal-600 dark:text-charcoal-300 line-clamp-2 leading-relaxed font-medium">
                {task.description}
              </p>
            )}
          </div>
        </div>

        {/* Postponement indicator */}
        {task.postponedCount > 0 && (
          <div className="mb-3 px-2.5 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center gap-1.5 text-[11px] font-bold text-amber-800 dark:text-amber-300">
            <Hourglass className="w-3.5 h-3.5 shrink-0 text-amber-500" aria-hidden="true" />
            <span>
              Postponed {task.postponedCount} time{task.postponedCount > 1 ? 's' : ''} (&quot;Kal Se Pakka&quot;)
            </span>
          </div>
        )}
      </div>

      {/* Footer Info: Deadline, Duration & Actions */}
      <div className="mt-4 pt-3.5 border-t border-cream-200 dark:border-charcoal-800 space-y-3">
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 min-w-0">
            <Calendar
              className={`w-3.5 h-3.5 shrink-0 ${taskOverdue ? 'text-rose-500' : 'text-coral-500'}`}
              aria-hidden="true"
            />
            <span
              className={`font-bold truncate ${
                taskOverdue
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-charcoal-800 dark:text-cream-200'
              }`}
            >
              {formatDate(task.deadline)}
            </span>
          </div>

          <div className="flex items-center gap-1 text-charcoal-500 dark:text-charcoal-400 font-medium shrink-0">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="font-mono text-charcoal-800 dark:text-cream-200 font-bold">
              {task.duration}h
            </span>
          </div>
        </div>

        {/* Action button bar */}
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
              taskOverdue
                ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                : 'bg-cream-100 dark:bg-charcoal-800 text-charcoal-600 dark:text-charcoal-300'
            }`}
          >
            {getRelativeTimeDescription(task.deadline, task.status)}
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setEditModalTask(task)}
              aria-label={`Edit ${task.title}`}
              className="p-1.5 rounded-xl text-charcoal-500 dark:text-charcoal-400 hover:text-charcoal-950 dark:hover:text-white hover:bg-cream-200 dark:hover:bg-charcoal-750 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-coral-500 cursor-pointer"
              title="Edit Task Details"
            >
              <Edit3 className="w-4 h-4" />
            </button>

            {!isCompleted && (
              <button
                type="button"
                onClick={() => setPostponeModalTask(task)}
                aria-label={`Postpone ${task.title}`}
                className="p-1.5 rounded-xl text-charcoal-500 dark:text-charcoal-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-cream-200 dark:hover:bg-charcoal-750 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-coral-500 cursor-pointer"
                title="Postpone Task (Kal Se Pakka)"
              >
                <Hourglass className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => toggleTaskStatus(task.id)}
              aria-label={isCompleted ? `Mark ${task.title} pending` : `Mark ${task.title} completed`}
              className={`p-1.5 rounded-xl transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-coral-500 cursor-pointer ${
                isCompleted
                  ? 'text-lime-600 dark:text-lime-400 hover:text-coral-500 hover:bg-cream-200 dark:hover:bg-charcoal-750'
                  : 'text-charcoal-500 dark:text-charcoal-400 hover:text-lime-600 dark:hover:text-lime-400 hover:bg-cream-200 dark:hover:bg-charcoal-750'
              }`}
              title={isCompleted ? 'Mark Pending' : 'Mark Completed'}
            >
              <CheckCircle2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => deleteTask(task.id)}
              aria-label={`Move ${task.title} to Trash`}
              className="p-1.5 rounded-xl text-charcoal-500 dark:text-charcoal-400 hover:text-rose-500 hover:bg-cream-200 dark:hover:bg-charcoal-750 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-coral-500 cursor-pointer"
              title="Move to Trash"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export default TaskCard;
