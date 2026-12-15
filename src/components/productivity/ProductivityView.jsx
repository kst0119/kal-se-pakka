import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import {
  Clock,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Layers,
  Hourglass,
  Calendar,
  Inbox,
  ArrowRight,
  Flame,
  Plus,
} from 'lucide-react';
import { useTask } from '../../context/TaskContext';
import { useTheme } from '../../context/ThemeContext';
import Card from '../common/Card';
import Button from '../common/Button';
import AnimatedNumber from '../common/AnimatedNumber';
import { formatDate } from '../../utils/dateUtils';

const CustomTooltip = ({ active, payload, label, isDark }) => {
  if (active && payload && payload.length) {
    return (
      <div
        className={`p-3 rounded-xl shadow-elevated backdrop-blur-md text-xs space-y-1.5 border ${
          isDark
            ? 'bg-charcoal-900/95 border-charcoal-700 text-cream-100'
            : 'bg-cream-50/95 border-cream-300 text-charcoal-900'
        }`}
      >
        {label && (
          <p
            className={`font-bold pb-1 border-b ${
              isDark ? 'text-cream-100 border-charcoal-750' : 'text-charcoal-900 border-cream-200'
            }`}
          >
            {label}
          </p>
        )}
        {payload.map((entry, idx) => (
          <p key={idx} className="flex items-center justify-between gap-4 font-mono">
            <span className="flex items-center gap-1.5 font-sans font-semibold text-charcoal-600 dark:text-charcoal-300">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: entry.color || entry.fill || '#FF5C35' }}
              />
              {entry.name}:
            </span>
            <span className={`font-bold ${isDark ? 'text-cream-50' : 'text-charcoal-950'}`}>
              {entry.value}
            </span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const ProductivityView = () => {
  const { stats, setActiveTab, isLoadingTasks } = useTask();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const {
    total,
    completed,
    pending,
    overdue,
    postponed,
    completionRate,
    procrastinationScore,
    completedHours,
    pendingHours,
    totalEstimatedHours = (completedHours || 0) + (pendingHours || 0),
    humorMessage,
    chartData,
    recommendedTask,
  } = stats;

  const { completedVsPending, category, weekly, trend } = chartData || {};

  // Theme-aware chart styling
  const gridColor = isDark ? '#262933' : '#EAE1D3';
  const axisColor = isDark ? '#B0B6C7' : '#5A6178';

  const chartColors = {
    Completed: '#84CC16',
    'In Progress': '#F59E0B',
    Pending: '#FF5C35',
    Overdue: '#EF4444',
  };

  const getProcrastinationLevel = (score) => {
    if (score >= 70) {
      return {
        label: 'Danger Zone',
        color: 'text-rose-600 dark:text-rose-400',
        badge: 'bg-rose-500/10 border-rose-500/25 text-rose-600 dark:text-rose-400',
      };
    }
    if (score >= 40) {
      return {
        label: 'Lagging Behind',
        color: 'text-amber-600 dark:text-amber-400',
        badge: 'bg-amber-500/10 border-amber-500/25 text-amber-700 dark:text-amber-300',
      };
    }
    if (score > 0) {
      return {
        label: 'In Control',
        color: 'text-coral-600 dark:text-coral-400',
        badge: 'bg-coral-500/10 border-coral-500/25 text-coral-600 dark:text-coral-400',
      };
    }
    return {
      label: 'Locked In',
      color: 'text-lime-700 dark:text-lime-400',
      badge: 'bg-lime-500/15 border-lime-500/30 text-lime-800 dark:text-lime-300',
    };
  };

  const procLevel = getProcrastinationLevel(procrastinationScore);

  if (isLoadingTasks) {
    return (
      <div className="space-y-6 animate-fade-in" aria-busy="true" aria-label="Loading analytics">
        <div className="rounded-2xl bg-white dark:bg-charcoal-850 border border-cream-300/80 dark:border-charcoal-750 p-6 h-24 animate-pulse" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="rounded-2xl bg-white dark:bg-charcoal-850 border border-cream-300/80 dark:border-charcoal-750 p-4 h-24 animate-pulse"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white dark:bg-charcoal-850 border border-cream-300/80 dark:border-charcoal-750 p-6 h-80 animate-pulse" />
          <div className="rounded-2xl bg-white dark:bg-charcoal-850 border border-cream-300/80 dark:border-charcoal-750 p-6 h-80 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. Contextual Humour & Procrastination Banner */}
      {humorMessage && (
        <div className="rounded-2xl bg-white dark:bg-charcoal-850 border border-cream-300/80 dark:border-charcoal-750 p-5 shadow-card-light dark:shadow-card-dark transition-colors">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="p-2.5 rounded-xl bg-coral-500/10 text-coral-500 border border-coral-500/20 shrink-0 mt-0.5">
                <Flame className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-coral-600 dark:text-coral-400">
                    {humorMessage.title}
                  </span>
                  <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold border ${procLevel.badge}`}>
                    Procrastination Score: {procrastinationScore}/100 ({procLevel.label})
                  </span>
                </div>
                <p className="text-sm font-semibold text-charcoal-900 dark:text-cream-100 italic">
                  &quot;{humorMessage.message}&quot;
                </p>
              </div>
            </div>

            <Button
              variant="primary"
              size="sm"
              onClick={() => setActiveTab('tasks')}
              className="shrink-0 self-end sm:self-auto"
            >
              Review Tasks
            </Button>
          </div>
        </div>
      )}

      {/* 2. Top Summary Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <Card className="p-4">
          <div className="flex items-center justify-between text-charcoal-500 dark:text-charcoal-400 text-[11px] font-bold uppercase tracking-wider">
            <span>Total</span>
            <Layers className="w-4 h-4 text-charcoal-500 dark:text-charcoal-300" aria-hidden="true" />
          </div>
          <div className="mt-2 text-2xl font-black font-mono text-charcoal-950 dark:text-cream-100">
            <AnimatedNumber value={total} />
          </div>
          <div className="text-[11px] text-charcoal-500 dark:text-charcoal-400 mt-0.5 font-medium">
            {totalEstimatedHours} hrs workload
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-charcoal-500 dark:text-charcoal-400 text-[11px] font-bold uppercase tracking-wider">
            <span>Completed</span>
            <CheckCircle2 className="w-4 h-4 text-lime-500" aria-hidden="true" />
          </div>
          <div className="mt-2 text-2xl font-black font-mono text-lime-700 dark:text-lime-400">
            <AnimatedNumber value={completed} />
          </div>
          <div className="text-[11px] text-lime-700 dark:text-lime-400 mt-0.5 font-semibold">
            {completionRate}% finished
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-charcoal-500 dark:text-charcoal-400 text-[11px] font-bold uppercase tracking-wider">
            <span>Pending</span>
            <Clock className="w-4 h-4 text-coral-500" aria-hidden="true" />
          </div>
          <div className="mt-2 text-2xl font-black font-mono text-coral-600 dark:text-coral-400">
            <AnimatedNumber value={pending} />
          </div>
          <div className="text-[11px] text-charcoal-500 dark:text-charcoal-400 mt-0.5 font-medium">
            {pendingHours} hrs left
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-charcoal-500 dark:text-charcoal-400 text-[11px] font-bold uppercase tracking-wider">
            <span>Overdue</span>
            <AlertTriangle className="w-4 h-4 text-rose-500" aria-hidden="true" />
          </div>
          <div className="mt-2 text-2xl font-black font-mono text-rose-600 dark:text-rose-400">
            <AnimatedNumber value={overdue} />
          </div>
          <div
            className={`text-[11px] mt-0.5 ${
              overdue > 0 ? 'text-rose-600 dark:text-rose-400 font-bold' : 'text-charcoal-500 dark:text-charcoal-400'
            }`}
          >
            {overdue > 0 ? 'Urgent attention' : 'Zero slips'}
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-charcoal-500 dark:text-charcoal-400 text-[11px] font-bold uppercase tracking-wider">
            <span>Postponed</span>
            <Hourglass className="w-4 h-4 text-amber-500" aria-hidden="true" />
          </div>
          <div className="mt-2 text-2xl font-black font-mono text-amber-600 dark:text-amber-400">
            <AnimatedNumber value={postponed} />
          </div>
          <div className="text-[11px] text-charcoal-500 dark:text-charcoal-400 mt-0.5 font-medium">
            &quot;Kal Se Pakka&quot; calls
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-charcoal-500 dark:text-charcoal-400 text-[11px] font-bold uppercase tracking-wider">
            <span>Delay Index</span>
            <Zap className="w-4 h-4 text-coral-500" aria-hidden="true" />
          </div>
          <div className="mt-2 text-2xl font-black font-mono text-charcoal-950 dark:text-white">
            <AnimatedNumber value={procrastinationScore} />
            <span className="text-xs text-charcoal-500 dark:text-charcoal-400 font-normal">/100</span>
          </div>
          <div className={`text-[10px] mt-0.5 font-extrabold uppercase ${procLevel.color}`}>
            {procLevel.label}
          </div>
        </Card>
      </div>

      {/* 3. Top Recommended Task Callout */}
      {recommendedTask && (
        <div className="p-5 rounded-2xl bg-white dark:bg-charcoal-850 border border-coral-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-card-light dark:shadow-card-dark">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-lime-400 text-charcoal-950">
                Top Priority Task
              </span>
              <span className="text-xs font-mono font-bold text-coral-600 dark:text-coral-400">
                ⚡ Score: {recommendedTask.priority?.toFixed(1) || '0.0'}
              </span>
            </div>
            <h4 className="text-base font-extrabold text-charcoal-950 dark:text-cream-100 truncate">
              {recommendedTask.title}
            </h4>
            <p className="text-xs text-charcoal-600 dark:text-charcoal-300">
              Deadline:{' '}
              <span className="font-mono text-coral-600 dark:text-coral-400 font-semibold">
                {formatDate(recommendedTask.deadline)}
              </span>{' '}
              • Effort:{' '}
              <span className="font-mono text-charcoal-800 dark:text-cream-200 font-semibold">
                {recommendedTask.duration} hrs
              </span>
            </p>
          </div>

          <Button
            variant="primary"
            size="sm"
            icon={ArrowRight}
            iconPosition="right"
            onClick={() => setActiveTab('dashboard')}
            className="shrink-0"
          >
            Open in Dashboard
          </Button>
        </div>
      )}

      {/* 4. Charts Row 1: Status Breakdown (Donut) & Category Distribution (Bar) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart 1: Completed vs Pending Distribution */}
        <div className="lg:col-span-5 min-w-0">
          <Card className="h-full flex flex-col justify-between">
            <div>
              <div className="pb-3 border-b border-cream-200 dark:border-charcoal-800 mb-4 flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-charcoal-950 dark:text-cream-100 text-base">
                    Task Status Breakdown
                  </h3>
                  <p className="text-xs text-charcoal-500 dark:text-charcoal-400">
                    Completed vs Pending vs Overdue
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-lime-700 dark:text-lime-400">
                  {completionRate}% done
                </span>
              </div>

              {completedVsPending && completedVsPending.length > 0 ? (
                <div className="h-64 w-full relative min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={completedVsPending}
                        cx="50%"
                        cy="46%"
                        innerRadius={52}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="value"
                        isAnimationActive={!prefersReducedMotion}
                        animationDuration={450}
                      >
                        {completedVsPending.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={chartColors[entry.name] || entry.color || '#FF5C35'}
                            stroke="transparent"
                          />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip isDark={isDark} />} />
                      <Legend
                        verticalAlign="bottom"
                        iconType="circle"
                        wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-64 flex flex-col items-center justify-center text-center p-4">
                  <Inbox className="w-10 h-10 text-charcoal-400 dark:text-charcoal-500 mb-2" aria-hidden="true" />
                  <p className="text-sm font-bold text-charcoal-800 dark:text-cream-200">
                    No task records yet
                  </p>
                  <p className="text-xs text-charcoal-500 dark:text-charcoal-400 mt-1 max-w-xs mb-3">
                    Add tasks to see a live status breakdown across your schedule.
                  </p>
                  <Button
                    variant="outline"
                    size="xs"
                    icon={Plus}
                    onClick={() => setActiveTab('add-task')}
                  >
                    Create Task
                  </Button>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-cream-200 dark:border-charcoal-800 flex items-center justify-between text-xs text-charcoal-500 dark:text-charcoal-400">
              <span>Completion Rate: {completionRate}%</span>
              <span className="font-mono">{total} total tasks</span>
            </div>
          </Card>
        </div>

        {/* Chart 2: Tasks by Category */}
        <div className="lg:col-span-7 min-w-0">
          <Card className="h-full flex flex-col justify-between">
            <div>
              <div className="pb-3 border-b border-cream-200 dark:border-charcoal-800 mb-4 flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-charcoal-950 dark:text-cream-100 text-base">
                    Workload by Category
                  </h3>
                  <p className="text-xs text-charcoal-500 dark:text-charcoal-400">
                    Completed, pending, and overdue counts per domain
                  </p>
                </div>
                <span className="text-xs font-mono font-semibold text-charcoal-500 dark:text-charcoal-400">
                  {category?.length || 0} categories
                </span>
              </div>

              {category && category.length > 0 ? (
                <div className="h-64 w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={category} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                      <XAxis dataKey="category" stroke={axisColor} fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke={axisColor} fontSize={11} allowDecimals={false} tickLine={false} axisLine={false} />
                      <Tooltip content={<CustomTooltip isDark={isDark} />} />
                      <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                      <Bar
                        dataKey="completed"
                        name="Completed"
                        fill="#84CC16"
                        radius={[6, 6, 0, 0]}
                        isAnimationActive={!prefersReducedMotion}
                        animationDuration={450}
                      />
                      <Bar
                        dataKey="pending"
                        name="Pending"
                        fill="#FF5C35"
                        radius={[6, 6, 0, 0]}
                        isAnimationActive={!prefersReducedMotion}
                        animationDuration={450}
                      />
                      <Bar
                        dataKey="overdue"
                        name="Overdue"
                        fill="#EF4444"
                        radius={[6, 6, 0, 0]}
                        isAnimationActive={!prefersReducedMotion}
                        animationDuration={450}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-64 flex flex-col items-center justify-center text-center p-4">
                  <Inbox className="w-10 h-10 text-charcoal-400 dark:text-charcoal-500 mb-2" aria-hidden="true" />
                  <p className="text-sm font-bold text-charcoal-800 dark:text-cream-200">
                    No category data
                  </p>
                  <p className="text-xs text-charcoal-500 dark:text-charcoal-400 mt-1 max-w-xs">
                    Assign categories (Assignment, Project, Exam) to compare workload.
                  </p>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-cream-200 dark:border-charcoal-800 flex items-center justify-between text-xs text-charcoal-500 dark:text-charcoal-400">
              <span>Categorical Distribution</span>
              <span className="font-semibold text-charcoal-700 dark:text-cream-200">Real-time sync</span>
            </div>
          </Card>
        </div>
      </div>

      {/* 5. Charts Row 2: Weekly Productivity & Completion Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart 3: Weekly Productivity (Last 7 Days) */}
        <div className="lg:col-span-6 min-w-0">
          <Card className="h-full flex flex-col justify-between">
            <div>
              <div className="pb-3 border-b border-cream-200 dark:border-charcoal-800 mb-4">
                <h3 className="font-extrabold text-charcoal-950 dark:text-cream-100 text-base">
                  Weekly Productivity (Past 7 Days)
                </h3>
                <p className="text-xs text-charcoal-500 dark:text-charcoal-400">
                  Scheduled deadlines vs tasks completed each day
                </p>
              </div>

              {weekly && weekly.length > 0 ? (
                <div className="h-64 w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weekly} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                      <XAxis dataKey="day" stroke={axisColor} fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke={axisColor} fontSize={11} allowDecimals={false} tickLine={false} axisLine={false} />
                      <Tooltip content={<CustomTooltip isDark={isDark} />} />
                      <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                      <Bar
                        dataKey="planned"
                        name="Planned / Due"
                        fill={isDark ? '#3D4253' : '#DCD0BE'}
                        radius={[6, 6, 0, 0]}
                        isAnimationActive={!prefersReducedMotion}
                        animationDuration={450}
                      />
                      <Bar
                        dataKey="completed"
                        name="Completed"
                        fill="#84CC16"
                        radius={[6, 6, 0, 0]}
                        isAnimationActive={!prefersReducedMotion}
                        animationDuration={450}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-64 flex flex-col items-center justify-center text-center p-4">
                  <Calendar className="w-10 h-10 text-charcoal-400 dark:text-charcoal-500 mb-2" aria-hidden="true" />
                  <p className="text-sm font-bold text-charcoal-800 dark:text-cream-200">
                    No weekly activity
                  </p>
                  <p className="text-xs text-charcoal-500 dark:text-charcoal-400 mt-1 max-w-xs">
                    Complete tasks across this week to track your output.
                  </p>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-cream-200 dark:border-charcoal-800 flex items-center justify-between text-xs text-charcoal-500 dark:text-charcoal-400">
              <span>7-Day Productivity Window</span>
              <span>Deduplicated completions</span>
            </div>
          </Card>
        </div>

        {/* Chart 4: Task Completion Trend (Area) */}
        <div className="lg:col-span-6 min-w-0">
          <Card className="h-full flex flex-col justify-between">
            <div>
              <div className="pb-3 border-b border-cream-200 dark:border-charcoal-800 mb-4">
                <h3 className="font-extrabold text-charcoal-950 dark:text-cream-100 text-base">
                  Cumulative Completion Trend
                </h3>
                <p className="text-xs text-charcoal-500 dark:text-charcoal-400">
                  Total completed tasks over time
                </p>
              </div>

              {trend && trend.length > 0 ? (
                <div className="h-64 w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trend} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                      <defs>
                        <linearGradient id="trendGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="5%" stopColor="#84CC16" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#84CC16" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                      <XAxis dataKey="label" stroke={axisColor} fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke={axisColor} fontSize={11} allowDecimals={false} tickLine={false} axisLine={false} />
                      <Tooltip content={<CustomTooltip isDark={isDark} />} />
                      <Area
                        type="monotone"
                        dataKey="completions"
                        name="Completed Tasks"
                        stroke="#84CC16"
                        strokeWidth={2.5}
                        fill="url(#trendGradient)"
                        isAnimationActive={!prefersReducedMotion}
                        animationDuration={450}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-64 flex flex-col items-center justify-center text-center p-4">
                  <Inbox className="w-10 h-10 text-charcoal-400 dark:text-charcoal-500 mb-2" aria-hidden="true" />
                  <p className="text-sm font-bold text-charcoal-800 dark:text-cream-200">
                    No completions yet
                  </p>
                  <p className="text-xs text-charcoal-500 dark:text-charcoal-400 mt-1 max-w-xs">
                    Mark tasks completed to trace your progress curve over time.
                  </p>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-cream-200 dark:border-charcoal-800 flex items-center justify-between text-xs text-charcoal-500 dark:text-charcoal-400">
              <span>Velocity Curve</span>
              <span className="font-mono">{trend?.length || 0} milestone{(trend?.length || 0) === 1 ? '' : 's'}</span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ProductivityView;
