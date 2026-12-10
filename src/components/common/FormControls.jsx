/**
 * FormControls.jsx
 * 
 * Shared design-system form primitives for consistent spacing, borders,
 * focus states, disabled states, and validation error messaging.
 */

import React from 'react';
import { AlertCircle } from 'lucide-react';

export const getInputClasses = ({ hasError = false, className = '' } = {}) => {
  return `w-full bg-cream-50 dark:bg-charcoal-900 border rounded-xl text-charcoal-950 dark:text-cream-50 placeholder-charcoal-400 dark:placeholder-charcoal-500 transition-all duration-200 focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed ${
    hasError
      ? 'border-rose-500 focus:ring-rose-500/40 focus:border-rose-500'
      : 'border-cream-300 dark:border-charcoal-700 hover:border-cream-400 dark:hover:border-charcoal-600 focus:ring-coral-500/40 focus:border-coral-500'
  } ${className}`;
};

export const FieldError = ({ message }) => {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="mt-1.5 text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1.5 font-bold animate-fade-in"
    >
      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
};

export const FormField = ({
  label,
  htmlFor,
  required = false,
  hint = null,
  error = null,
  children,
  className = '',
}) => {
  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="block text-xs font-bold uppercase tracking-wider text-charcoal-700 dark:text-cream-200 mb-1.5"
        >
          {label}{' '}
          {required && (
            <span className="text-coral-500" aria-hidden="true">
              *
            </span>
          )}
          {hint && (
            <span className="ml-1.5 text-charcoal-400 dark:text-charcoal-500 text-[11px] font-medium normal-case tracking-normal">
              {hint}
            </span>
          )}
        </label>
      )}
      {children}
      <FieldError message={error} />
    </div>
  );
};

