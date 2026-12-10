import React from 'react';
import { Loader2 } from 'lucide-react';

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconPosition = 'left',
  className = '',
  disabled = false,
  loading = false,
  loadingText = null,
  onClick,
  type = 'button',
  ...props
}) => {
  const isDisabled = disabled || loading;

  const baseStyles =
    'group inline-flex items-center justify-center font-bold tracking-tight transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-100 dark:focus-visible:ring-offset-charcoal-900 active:scale-[0.97] select-none disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none cursor-pointer';

  const sizeStyles = {
    xs: 'text-[11px] px-2.5 py-1 rounded-lg gap-1',
    sm: 'text-xs px-3.5 py-2 rounded-xl gap-1.5',
    md: 'text-xs sm:text-sm px-4 py-2.5 rounded-xl gap-2',
    lg: 'text-sm sm:text-base px-6 py-3 rounded-2xl gap-2.5',
  };

  const variantStyles = {
    primary:
      'bg-coral-500 hover:bg-coral-600 text-white shadow-coral-glow hover:shadow-elevated focus-visible:ring-coral-500 border border-coral-400/30',
    purple:
      'bg-coral-500 hover:bg-coral-600 text-white shadow-coral-glow hover:shadow-elevated focus-visible:ring-coral-500 border border-coral-400/30',
    lime:
      'bg-lime-400 hover:bg-lime-500 text-charcoal-950 font-extrabold shadow-lime-glow hover:shadow-elevated focus-visible:ring-lime-500 border border-lime-500/30',
    secondary:
      'bg-cream-200 hover:bg-cream-300 dark:bg-charcoal-800 dark:hover:bg-charcoal-750 text-charcoal-800 dark:text-cream-100 border border-cream-300/80 dark:border-charcoal-700 focus-visible:ring-charcoal-500 shadow-sm',
    outline:
      'bg-transparent hover:bg-cream-200/70 dark:hover:bg-charcoal-800/70 text-charcoal-700 dark:text-cream-200 border border-cream-300 dark:border-charcoal-700 hover:border-coral-500/50 focus-visible:ring-coral-500',
    ghost:
      'bg-transparent hover:bg-cream-200/60 dark:hover:bg-charcoal-800/60 text-charcoal-600 dark:text-charcoal-300 hover:text-charcoal-950 dark:hover:text-cream-50 focus-visible:ring-coral-500',
    danger:
      'bg-rose-500/10 hover:bg-rose-500 text-rose-600 dark:text-rose-400 hover:text-white border border-rose-500/20 focus-visible:ring-rose-500',
    success:
      'bg-emerald-500/10 hover:bg-emerald-500 text-emerald-600 dark:text-emerald-400 hover:text-white border border-emerald-500/20 focus-visible:ring-emerald-500',
  };

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      onClick={isDisabled ? undefined : onClick}
      className={`${baseStyles} ${sizeStyles[size] || sizeStyles.md} ${variantStyles[variant] || variantStyles.primary} ${className}`}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 shrink-0 animate-spin" aria-hidden="true" />
          <span>{loadingText || children}</span>
        </>
      ) : (
        <>
          {Icon && iconPosition === 'left' && (
            <Icon
              className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-105"
              aria-hidden="true"
            />
          )}
          {children}
          {Icon && iconPosition === 'right' && (
            <Icon
              className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          )}
        </>
      )}
    </button>
  );
};

export default Button;
