import React from 'react';
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Smile,
  Plus,
  Calendar,
  TrendingUp,
  WifiOff,
} from 'lucide-react';
import { useTask } from '../../context/TaskContext';
import { useAuth } from '../../context/AuthContext';
import { getTodayFormatted } from '../../utils/dateUtils';
import StatCard from './StatCard';
import NextRecommendedTask from './NextRecommendedTask';
import TodayOverview from './TodayOverview';
import ProductivityIndicator from './ProductivityIndicator';
import Button from '../common/Button';

const getTimeGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

const DashboardSkeleton = () => (
  <div className="space-y-6 animate-fade-in" aria-busy="true" aria-label="Loading dashboard">
    <div className="rounded-3xl bg-white dark:bg-charcoal-850 border border-cream-300/80 dark:border-charcoal-750 p-6 sm:p-8 h-40 animate-pulse" />
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="rounded-2xl bg-white dark:bg-charcoal-850 border border-cream-300/80 dark:border-charcoal-750 p-5 h-28 animate-pulse"
        />
      ))}
    </div>
    <div className="rounded-2xl bg-white dark:bg-charcoal-850 border border-cream-300/80 dark:border-charcoal-750 p-6 h-56 animate-pulse" />
  </div>
);

const DashboardView = () => {
  const { stats, setActiveTab, isLoadingTasks, cloudSyncStatus } = useTask();
  const { user } = useAuth();

  const firstName =
    user?.user_metadata?.full_name?.split(' ')[0] ||
    user?.email?.split('@')[0] ||
    'Bestie';

  if (isLoadingTasks) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Cloud Sync Error Notice (if any) */}
      {cloudSyncStatus === 'error' && (
        <div
          role="alert"
          className="rounded-2xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-2.5"
        >
          <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            Cloud sync encountered an issue. Changes may not be saved until connection is restored.
          </span>
        </div>
      )}

      {/* A. Welcome / Overview Banner */}
      <section
        aria-label="Dashboard overview"
        className="relative overflow-hidden rounded-3xl bg-white dark:bg-charcoal-850 border border-cream-300/80 dark:border-charcoal-750 p-6 sm:p-7 shadow-card-light dark:shadow-card-dark transition-colors"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2.5 min-w-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cream-100 dark:bg-charcoal-900 border border-cream-300/80 dark:border-charcoal-750 text-charcoal-700 dark:text-cream-200 text-xs font-bold">
              <Calendar className="w-3.5 h-3.5 text-coral-500" aria-hidden="true" />
              <span>{getTodayFormatted()}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-charcoal-950 dark:text-white tracking-tight">
              {getTimeGreeting()}, {firstName}! Ready to lock in? 🔥
            </h2>

            <p className="text-xs sm:text-sm text-charcoal-600 dark:text-charcoal-300 max-w-2xl leading-relaxed font-medium">
              You have{' '}
              <span className="font-black text-charcoal-950 dark:text-white font-mono">
                {stats.pending}
              </span>{' '}
              active pending task{stats.pending === 1 ? '' : 's'}
              {stats.overdue > 0 ? (
                <span>
                  , including{' '}
                  <span className="text-rose-600 dark:text-rose-400 font-black font-mono">
                    {stats.overdue} overdue
                  </span>
                  —tackle them before saying &quot;Kal Se Pakka&quot;.
                </span>
              ) : (
                <span> and zero overdue items. Clean momentum today!</span>
              )}
            </p>

            {stats.humorMessage && (
              <p className="text-xs text-charcoal-500 dark:text-charcoal-400 italic pt-0.5 flex items-center gap-1.5 font-medium">
                <Smile className="w-3.5 h-3.5 text-coral-500 shrink-0" aria-hidden="true" />
                <span>&quot;{stats.humorMessage.message}&quot;</span>
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button variant="secondary" size="md" onClick={() => setActiveTab('tasks')}>
              View All Tasks
            </Button>
            <Button
              variant="primary"
              size="md"
              icon={Plus}
              onClick={() => setActiveTab('add-task')}
              className="shadow-coral-glow"
            >
              New Task
            </Button>
          </div>
        </div>
      </section>

      {/* B. Productivity Summary Cards */}
      <section aria-label="Productivity summary metrics">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
          <StatCard
            title="Total Active"
            value={stats.total}
            subtitle="Tasks on your board"
            icon={Layers}
            accentColor="neutral"
            onClick={() => setActiveTab('tasks')}
          />
          <StatCard
            title="Pending"
            value={stats.pending}
            subtitle={`${stats.pendingHours || 0}h estimated`}
            icon={Clock}
            accentColor="coral"
            onClick={() => setActiveTab('tasks')}
          />
          <StatCard
            title="Completed"
            value={stats.completed}
            subtitle="Finished milestones"
            icon={CheckCircle2}
            accentColor="lime"
            onClick={() => setActiveTab('history')}
          />
          <StatCard
            title="Overdue"
            value={stats.overdue}
            subtitle={stats.overdue > 0 ? 'Needs attention' : 'On schedule'}
            icon={AlertTriangle}
            accentColor="rose"
            onClick={() => setActiveTab('tasks')}
          />
          <div className="col-span-2 sm:col-span-1">
            <StatCard
              title="Completion"
              value={stats.completionRate}
              suffix="%"
              subtitle={`${stats.completed} of ${stats.total} done`}
              icon={TrendingUp}
              accentColor="lime"
              onClick={() => setActiveTab('productivity')}
            />
          </div>
        </div>
      </section>

      {/* C. Priority / Recommended Task Section */}
      <section aria-label="Highest priority recommended task">
        <div className="flex items-center justify-between mb-3 px-1">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-black text-charcoal-950 dark:text-white tracking-tight">
              Next Recommended Task
            </h2>
            <span className="text-xs text-charcoal-500 dark:text-charcoal-400 font-semibold hidden sm:inline">
              • Ranked by deadline urgency, importance &amp; effort
            </span>
          </div>
        </div>
        <NextRecommendedTask />
      </section>

      {/* D. Today's Schedule + Productivity Radar */}
      <section aria-label="Today overview and momentum" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 min-w-0">
          <TodayOverview />
        </div>
        <div className="lg:col-span-5 min-w-0">
          <ProductivityIndicator />
        </div>
      </section>
    </div>
  );
};

export default DashboardView;
