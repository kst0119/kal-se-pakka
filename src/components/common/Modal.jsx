/**
 * Modal.jsx
 * 
 * Accessible shared Modal container with smooth entrance and exit animations,
 * Escape-key dismissal, backdrop click dismissal, and reduced-motion support.
 */

import React, { useEffect, useId, useState } from 'react';
import { X } from 'lucide-react';

const EXIT_DURATION_MS = 190;

const Modal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon: Icon,
  iconClassName = 'bg-coral-500/15 text-coral-500 border-coral-500/25',
  maxWidthClass = 'max-w-xl',
  children,
}) => {
  const [shouldRender, setShouldRender] = useState(Boolean(isOpen));
  const [isClosing, setIsClosing] = useState(false);
  const titleId = useId();

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setIsClosing(false);
      return;
    }

    if (shouldRender) {
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReduced) {
        setShouldRender(false);
        setIsClosing(false);
        return;
      }

      setIsClosing(true);
      const timer = setTimeout(() => {
        setShouldRender(false);
        setIsClosing(false);
      }, EXIT_DURATION_MS);
      return () => clearTimeout(timer);
    }
  }, [isOpen, shouldRender]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!shouldRender) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose?.();
        }
      }}
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-950/70 backdrop-blur-sm overflow-y-auto ${
        isClosing ? 'modal-overlay-exit' : 'modal-overlay-enter'
      }`}
    >
      <div
        className={`bg-cream-50 dark:bg-charcoal-850 border border-cream-300 dark:border-charcoal-750 rounded-3xl w-full ${maxWidthClass} shadow-elevated overflow-hidden my-8 ${
          isClosing ? 'modal-panel-exit' : 'modal-panel-enter'
        }`}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-cream-200 dark:border-charcoal-750 bg-cream-100/70 dark:bg-charcoal-900/60">
          <div className="flex items-center gap-3 min-w-0">
            {Icon && (
              <div className={`p-2 rounded-xl border shrink-0 ${iconClassName}`}>
                <Icon className="w-5 h-5" aria-hidden="true" />
              </div>
            )}
            <div className="min-w-0">
              <h3
                id={titleId}
                className="font-extrabold text-charcoal-950 dark:text-cream-50 text-base sm:text-lg tracking-tight truncate"
              >
                {title}
              </h3>
              {subtitle && (
                <p className="text-xs text-charcoal-500 dark:text-charcoal-400 font-medium truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-xl text-charcoal-400 hover:text-charcoal-950 dark:hover:text-cream-100 hover:bg-cream-200 dark:hover:bg-charcoal-750 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-coral-500 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {children}
      </div>
    </div>
  );
};

export default Modal;

