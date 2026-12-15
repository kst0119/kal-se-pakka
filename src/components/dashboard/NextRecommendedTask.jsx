import React from 'react';
import {
  Clock,
  CheckCircle2,
  ArrowRight,
  Hourglass,
  Calendar,
  AlertCircle,
  Zap,
  Activity,
  Flame,
  Edit3,
  Plus,
} from 'lucide-react';
import { useTask } from '../../context/TaskContext';
import { CategoryBadge, ImportanceBadge } from '../common/Badge';
import { formatDate, getRelativeTimeDescription, isOverdue } from '../../utils/dateUtils';
import Button from '../common/Button';

const NextRecommendedTask = () => {
  const { stats, toggleTaskStatus, setPostponeModalTask, setEditModalTask, setActiveTab } = useTask();
  const task = stats.recommendedTask;

  if (!task) {
    return (
      <div className="rounded-2xl bg-white dark:bg-charcoal-850 border border-cream-300/80 dark:border-charcoal-750 p-6 sm:p-8 shadow-card-light dark:shadow-card-dark">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-lime-400 text-charcoal-950 flex items-center justify-center font-black text-2xl shadow-lime-glow shrink-0">
              <span aria-hidden="true">👑</span>
            </div>
            <div>
              <h3 className="text-lg font-black text-charcoal-950 dark:text-white tracking-tight">
                Queue Cleared! God Mode Unlocked.
              </h3>
              <p className="text-xs sm:text-sm text-charcoal-600 dark:text-charcoal-300 font-medium mt-0.5">
                Your priority queue is empty—you&apos;ve tackled every active assignment and deadline.
              </p>
            </div>
          </div>
          <Button
            variant="primary"
            size="sm"
            icon={Plus}
            onClick={() => setActiveTab('add-task')}
            className="shrink-0"
          >
            Schedule Next Task
          </Button>
        </div>
      </div>
    );
  }

  const taskIsOverdue = isOverdue(task.deadline, task.status);
  const priorityData = task.priorityData || {};
  const priorityScore = task.priority !== undefined ? task.priority : (priorityData.priorityScore || 0);

  return (
    <div className="card-hover relative overflow-hidden rounded-2xl bg-white dark:bg-charcoal-850 border border-coral-500/35 p-6 sm:p-7 shadow-card-light dark:shadow-card-dark transition-all">
      {/* Subtle top coral hairline */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-coral-500" aria-hidden="true" />

      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-coral-500 text-white text-[11px] font-black uppercase tracking-wider shadow-sm">
            <Flame className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Top Priority • Focus Next</span>
          </span>

          <div
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lime-400 text-charcoal-950 text-xs font-black font-mono shadow-sm"
            title="Priority Score = 0.5×Urgency + 0.3×Importance + 0.2×Effort"
          >
            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Score: {priorityScore.toFixed(1)} / 100</span>
          </div>

          {taskIsOverdue && (
            <span className="px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-xs font-extrabold inline-flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Overdue</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <CategoryBadge category={task.category} />
          <ImportanceBadge importance={task.importance} />
        </div>
      </div>

      {/* Title & Description */}
      <div className="space-y-1.5 mb-5">
        <h3 className="text-xl sm:text-2xl font-black text-charcoal-950 dark:text-white tracking-tight leading-snug">
          {task.title}
        </h3>
        {task.description && (
          <p className="text-xs sm:text-sm text-charcoal-600 dark:text-charcoal-300 leading-relaxed max-w-3xl font-medium">
            {task.description}
          </p>
        )}
      </div>

      {/* Priority Breakdown Chips */}
      <div className="mb-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="px-3.5 py-2.5 rounded-xl bg-cream-50 dark:bg-charcoal-900 border border-cream-200 dark:border-charcoal-800 flex items-center justify-between text-xs">
          <span className="text-charcoal-500 dark:text-charcoal-400 font-bold">Urgency (50%)</span>
          <span className="font-mono font-black text-coral-600 dark:text-coral-400">
            {priorityData.urgencyScore !== undefined ? `${priorityData.urgencyScore.toFixed(0)} / 100` : '—'}
          </span>
        </div>

        <div className="px-3.5 py-2.5 rounded-xl bg-cream-50 dark:bg-charcoal-900 border border-cream-200 dark:border-charcoal-800 flex items-center justify-between text-xs">
          <span className="text-charcoal-500 dark:text-charcoal-400 font-bold">Importance (30%)</span>
          <span className="font-mono font-black text-amber-600 dark:text-amber-400">
            {priorityData.importanceScore !== undefined ? `${priorityData.importanceScore} / 100` : '—'}
          </span>
        </div>

        <div className="px-3.5 py-2.5 rounded-xl bg-cream-50 dark:bg-charcoal-900 border border-cream-200 dark:border-charcoal-800 flex items-center justify-between text-xs">
          <span className="text-charcoal-500 dark:text-charcoal-400 font-bold">Effort (20%)</span>
          <span className="font-mono font-black text-lime-700 dark:text-lime-400">
            {priorityData.effortScore !== undefined ? `${priorityData.effortScore} / 100` : '—'}
          </span>
        </div>
      </div>

      {/* Algorithmic Reason Box */}
      <div className="mb-5 p-3.5 rounded-xl bg-cream-50 dark:bg-charcoal-900 border border-cream-200 dark:border-charcoal-800 text-xs text-charcoal-700 dark:text-charcoal-300 flex items-start gap-2.5">
        <div className="p-1 rounded-lg bg-coral-500/10 text-coral-500 mt-0.5 shrink-0">
          <Activity className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="leading-relaxed">
          <span className="font-extrabold text-coral-600 dark:text-coral-400">Why this task first: </span>
          <span className="font-medium">{stats.recommendationReason}</span>
        </div>
      </div>

      {/* Metadata & Actions Footer */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-4 border-t border-cream-200 dark:border-charcoal-800">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
          <div className="flex items-center gap-1.5">
            <Calendar className={`w-4 h-4 ${taskIsOverdue ? 'text-rose-500' : 'text-coral-500'}`} aria-hidden="true" />
            <span className="font-bold text-charcoal-800 dark:text-cream-200">
              {formatDate(task.deadline)}
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                taskIsOverdue
                  ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                  : 'bg-cream-200 dark:bg-charcoal-750 text-charcoal-700 dark:text-cream-200'
              }`}
            >
              {getRelativeTimeDescription(task.deadline, task.status)}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-charcoal-600 dark:text-charcoal-300 font-medium">
            <Clock className="w-4 h-4 text-charcoal-400" aria-hidden="true" />
            <span className="font-mono font-bold text-charcoal-800 dark:text-cream-100">{task.duration} hrs</span>
            <span>estimated</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setEditModalTask(task)}
            icon={Edit3}
          >
            Edit
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setPostponeModalTask(task)}
            icon={Hourglass}
          >
            Postpone
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => toggleTaskStatus(task.id)}
            className="shadow-coral-glow"
            icon={CheckCircle2}
          >
            Mark Done
          </Button>

          <button
            type="button"
            onClick={() => setActiveTab('tasks')}
            aria-label="View all tasks"
            className="group p-2 rounded-xl text-charcoal-400 hover:text-charcoal-900 dark:hover:text-white hover:bg-cream-200/70 dark:hover:bg-charcoal-800 transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-coral-500 cursor-pointer"
            title="View all tasks"
          >
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default NextRecommendedTask;
