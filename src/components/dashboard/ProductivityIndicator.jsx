import React from 'react';
import { Target, Zap, Flame } from 'lucide-react';
import { useTask } from '../../context/TaskContext';
import Card from '../common/Card';
import AnimatedNumber from '../common/AnimatedNumber';

const ProductivityIndicator = () => {
  const { stats } = useTask();

  const totalTasks = stats.total;
  const completedTasks = stats.completed;
  const overdueTasks = stats.overdue;
  // Separate non-overdue pending from overdue so stacked ratio equals 100%
  const onTrackPendingTasks = Math.max(0, stats.pending - overdueTasks);
  const completionRate = stats.completionRate;
  const procrastinationScore = stats.procrastinationScore || 0;
  const humorMessage = stats.humorMessage;
  const pendingHours = stats.pendingHours || 0;

  // SVG circular progress calculation
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (completionRate / 100) * circumference;

  const getProcrastinationRating = () => {
    if (procrastinationScore >= 70) {
      return { label: 'High Delay Risk', color: 'text-rose-600 dark:text-rose-400' };
    }
    if (procrastinationScore >= 40) {
      return { label: 'Moderate Delay', color: 'text-amber-600 dark:text-amber-400' };
    }
    if (completionRate >= 50) {
      return { label: 'Peak Focus Flow', color: 'text-lime-700 dark:text-lime-400' };
    }
    return { label: 'Active Progress', color: 'text-coral-600 dark:text-coral-400' };
  };

  const rating = getProcrastinationRating();
  const safeTotal = totalTasks || 1;

  return (
    <Card className="h-full flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-4 border-b border-cream-200 dark:border-charcoal-800 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-coral-500/10 text-coral-500">
              <Target className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-extrabold text-charcoal-950 dark:text-white text-base">
                Productivity Radar
              </h3>
              <p className="text-xs text-charcoal-500 dark:text-charcoal-400 font-medium">
                Momentum &amp; delay telemetry
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 text-[11px] font-black text-charcoal-950 px-2.5 py-1 rounded-full bg-lime-400 shadow-sm">
            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Live</span>
          </span>
        </div>

        {/* Circular Gauge and Metrics */}
        <div className="flex flex-col sm:flex-row items-center gap-5 my-2">
          {/* Radial progress ring */}
          <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
              <circle
                cx="50"
                cy="50"
                r={radius}
                stroke="currentColor"
                strokeWidth="8"
                className="text-cream-300 dark:text-charcoal-750 fill-none"
              />
              <circle
                cx="50"
                cy="50"
                r={radius}
                stroke="url(#coralLimeGradient)"
                strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-500 ease-out fill-none"
              />
              <defs>
                <linearGradient id="coralLimeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FF5C35" />
                  <stop offset="100%" stopColor="#C6F10E" />
                </linearGradient>
              </defs>
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-black text-charcoal-950 dark:text-white font-mono tracking-tight">
                <AnimatedNumber value={completionRate} suffix="%" />
              </span>
              <span className="text-[10px] uppercase font-black text-charcoal-400">Done</span>
            </div>
          </div>

          {/* Breakdown summary */}
          <div className="flex-1 w-full space-y-2.5">
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-charcoal-500 dark:text-charcoal-400 font-bold">Status Mix</span>
                <span className={`font-black text-[11px] ${rating.color}`}>{rating.label}</span>
              </div>
              <div
                className="w-full h-2.5 rounded-full bg-cream-200 dark:bg-charcoal-750 overflow-hidden flex"
                role="img"
                aria-label={`${completedTasks} completed, ${onTrackPendingTasks} on-track pending, ${overdueTasks} overdue`}
              >
                <div
                  style={{ width: `${(completedTasks / safeTotal) * 100}%` }}
                  className="bg-lime-400 transition-all duration-300"
                  title={`Completed: ${completedTasks}`}
                />
                <div
                  style={{ width: `${(onTrackPendingTasks / safeTotal) * 100}%` }}
                  className="bg-coral-500 transition-all duration-300"
                  title={`Pending (on track): ${onTrackPendingTasks}`}
                />
                <div
                  style={{ width: `${(overdueTasks / safeTotal) * 100}%` }}
                  className="bg-rose-500 transition-all duration-300"
                  title={`Overdue: ${overdueTasks}`}
                />
              </div>
              <div className="flex items-center gap-3 mt-1.5 text-[10px] font-bold text-charcoal-500 dark:text-charcoal-400">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-lime-400" /> Done ({completedTasks})
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-coral-500" /> Active ({onTrackPendingTasks})
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-rose-500" /> Late ({overdueTasks})
                </span>
              </div>
            </div>

            <div className="text-xs text-charcoal-500 dark:text-charcoal-400 pt-1 space-y-1">
              <div className="flex items-center justify-between">
                <span>Remaining Effort:</span>
                <span className="font-mono text-charcoal-900 dark:text-cream-100 font-bold">
                  {pendingHours.toFixed(1)} hrs
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Procrastination Score:</span>
                <span className={`font-mono font-black ${rating.color}`}>
                  <AnimatedNumber value={procrastinationScore} suffix=" / 100" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Motivational insight footer */}
      <div className="mt-4 pt-3 border-t border-cream-200 dark:border-charcoal-800 flex items-center justify-between gap-2 text-xs text-charcoal-600 dark:text-charcoal-400 font-medium">
        <span className="flex items-center gap-1.5 min-w-0">
          <Flame className="w-3.5 h-3.5 text-coral-500 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {humorMessage?.message || `Completed: ${completedTasks} / ${totalTasks} tasks`}
          </span>
        </span>
        <span className="text-charcoal-400 shrink-0 font-mono text-[11px]">
          {completedTasks}/{totalTasks}
        </span>
      </div>
    </Card>
  );
};

export default ProductivityIndicator;
