import React, { useEffect, useRef, useState } from 'react';

/**
 * Tasteful count-up numeric display for summary KPIs.
 * Respects `prefers-reduced-motion` and falls back immediately to `value`.
 */
const AnimatedNumber = ({ value = 0, duration = 360, suffix = '' }) => {
  const numericTarget = Number.isFinite(Number(value)) ? Number(value) : 0;

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [displayValue, setDisplayValue] = useState(numericTarget);
  const prevRef = useRef(numericTarget);

  useEffect(() => {
    if (prefersReduced || typeof requestAnimationFrame === 'undefined') {
      setDisplayValue(numericTarget);
      prevRef.current = numericTarget;
      return;
    }

    const startVal = prevRef.current;
    if (startVal === numericTarget) return;

    let frameId = null;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(startVal + (numericTarget - startVal) * eased);
      setDisplayValue(next);

      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        setDisplayValue(numericTarget);
        prevRef.current = numericTarget;
      }
    };

    frameId = requestAnimationFrame(step);
    return () => {
      if (frameId !== null) cancelAnimationFrame(frameId);
      prevRef.current = numericTarget;
    };
  }, [numericTarget, duration, prefersReduced]);

  return (
    <span>
      {displayValue}
      {suffix}
    </span>
  );
};

export default AnimatedNumber;
