import React from 'react';

const Card = ({
  children,
  className = '',
  hoverEffect = false,
  glow = false,
  accent = null, // 'coral' | 'lime'
  onClick,
  ...props
}) => {
  const isInteractive = Boolean(onClick);

  return (
    <div
      onClick={onClick}
      role={isInteractive ? 'button' : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      onKeyDown={
        isInteractive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick(e);
              }
            }
          : undefined
      }
      className={`
        bg-white dark:bg-charcoal-850/95 rounded-2xl border border-cream-300/80 dark:border-charcoal-750 p-5 sm:p-6
        text-charcoal-900 dark:text-cream-50 transition-all duration-200
        ${hoverEffect ? 'card-hover hover:border-coral-500/40 dark:hover:border-coral-500/40 shadow-card-light dark:shadow-card-dark hover:shadow-elevated cursor-pointer' : 'shadow-card-light dark:shadow-card-dark'}
        ${isInteractive ? 'focus:outline-none focus-visible:ring-2 focus-visible:ring-coral-500 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-100 dark:focus-visible:ring-offset-charcoal-900' : ''}
        ${glow ? 'ring-1 ring-coral-500/30 shadow-coral-glow' : ''}
        ${accent === 'coral' ? 'border-l-4 border-l-coral-500' : ''}
        ${accent === 'lime' ? 'border-l-4 border-l-lime-400' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
