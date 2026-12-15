import React from 'react';
import Card from '../common/Card';
import AnimatedNumber from '../common/AnimatedNumber';

const StatCard = ({
  title,
  value,
  suffix = '',
  subtitle,
  icon: Icon,
  accentColor = 'coral',
  onClick,
}) => {
  const colorMap = {
    coral: {
      border: 'hover:border-coral-500/45',
      iconBg: 'bg-coral-500/10 text-coral-600 dark:text-coral-400 border-coral-500/20',
      valueColor: 'text-charcoal-950 dark:text-white',
    },
    lime: {
      border: 'hover:border-lime-500/45',
      iconBg: 'bg-lime-400/20 text-lime-800 dark:text-lime-300 border-lime-500/30',
      valueColor: 'text-lime-700 dark:text-lime-300',
    },
    amber: {
      border: 'hover:border-amber-500/45',
      iconBg: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20',
      valueColor: 'text-charcoal-950 dark:text-white',
    },
    rose: {
      border: 'hover:border-rose-500/45',
      iconBg: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
      valueColor: 'text-rose-600 dark:text-rose-400',
    },
    neutral: {
      border: 'hover:border-charcoal-400/50 dark:hover:border-charcoal-600',
      iconBg: 'bg-cream-200 dark:bg-charcoal-800 text-charcoal-700 dark:text-cream-200 border-cream-300 dark:border-charcoal-700',
      valueColor: 'text-charcoal-950 dark:text-white',
    },
  };

  const scheme = colorMap[accentColor] || colorMap.coral;

  return (
    <Card
      hoverEffect={Boolean(onClick)}
      onClick={onClick}
      className={`relative overflow-hidden p-4 sm:p-5 ${scheme.border}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-charcoal-500 dark:text-charcoal-400 truncate">
            {title}
          </p>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className={`text-2xl sm:text-3xl font-black font-mono tracking-tight ${scheme.valueColor}`}>
              <AnimatedNumber value={value} suffix={suffix} />
            </span>
          </div>
          {subtitle && (
            <p className="mt-1 text-xs text-charcoal-600 dark:text-charcoal-400 font-medium truncate">
              {subtitle}
            </p>
          )}
        </div>

        <div className={`p-2.5 rounded-xl border shrink-0 transition-transform duration-200 ${scheme.iconBg}`}>
          <Icon className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
        </div>
      </div>
    </Card>
  );
};

export default StatCard;
