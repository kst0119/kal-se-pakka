import React, { useEffect, useState } from 'react';
import { CheckCircle2, Info, X, Sparkles, Flame, Clock } from 'lucide-react';
import { useTask } from '../../context/TaskContext';

const TOAST_EXIT_MS = 200;

const Toast = () => {
  const { toast, showToast } = useTask();
  const [renderedToast, setRenderedToast] = useState(null);
  const [isExiting, setIsExiting] = useState(false);

  const hasValidToast = Boolean(toast && toast.message);

  useEffect(() => {
    if (hasValidToast) {
      setRenderedToast(toast);
      setIsExiting(false);
      return;
    }

    if (renderedToast) {
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReduced) {
        setRenderedToast(null);
        setIsExiting(false);
        return;
      }

      setIsExiting(true);
      const timer = setTimeout(() => {
        setRenderedToast(null);
        setIsExiting(false);
      }, TOAST_EXIT_MS);
      return () => clearTimeout(timer);
    }
  }, [toast, hasValidToast, renderedToast]);

  if (!renderedToast) return null;

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      setRenderedToast(null);
      setIsExiting(false);
      showToast(null);
    }, TOAST_EXIT_MS);
  };

  const icons = {
    success: <Flame className="w-5 h-5 text-coral-500 shrink-0" />,
    warning: <Clock className="w-5 h-5 text-amber-500 shrink-0" />,
    info: <Sparkles className="w-5 h-5 text-lime-500 dark:text-lime-400 shrink-0" />,
    celebrate: <CheckCircle2 className="w-5 h-5 text-lime-500 dark:text-lime-400 shrink-0" />,
  };

  const borders = {
    success: 'border-coral-500/35',
    warning: 'border-amber-500/40',
    info: 'border-lime-500/35',
    celebrate: 'border-lime-500/45',
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-4 right-4 left-4 sm:left-auto sm:bottom-6 sm:right-6 z-50 sm:max-w-sm w-auto sm:w-full ${
        isExiting ? 'toast-exit' : 'toast-enter'
      }`}
    >
      <div
        className={`flex items-start gap-3 p-4 rounded-2xl bg-white/95 dark:bg-charcoal-850/95 border ${
          borders[renderedToast.type] || borders.info
        } shadow-elevated backdrop-blur-md text-charcoal-900 dark:text-cream-50 transition-colors`}
      >
        <div className="mt-0.5" aria-hidden="true">
          {icons[renderedToast.type] || <Info className="w-5 h-5 text-coral-500 shrink-0" />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[11px] uppercase tracking-wider font-extrabold text-coral-500 dark:text-coral-400 mb-0.5">
            Kal Se Pakka • {renderedToast.type === 'warning' ? 'Heads Up' : 'Reaction'}
          </div>
          <div className="text-xs sm:text-sm font-semibold leading-snug break-words">
            {renderedToast.message}
          </div>
        </div>
        <button
          type="button"
          onClick={handleClose}
          className="text-charcoal-400 hover:text-charcoal-800 dark:hover:text-cream-100 hover:bg-cream-200/60 dark:hover:bg-charcoal-800 rounded-lg transition-colors p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-coral-500 cursor-pointer shrink-0"
          aria-label="Close notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default Toast;
