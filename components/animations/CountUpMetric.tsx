import React, { useEffect, useMemo, useRef, useState } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

interface CountUpMetricProps {
  value: string;
  duration?: number;
  className?: string;
}

interface ParsedMetric {
  prefix: string;
  target: number;
  decimals: number;
  suffix: string;
  hasNumeric: boolean;
}

const parseMetricValue = (value: string): ParsedMetric => {
  const match = value.match(/^([^\d.-]*)(-?\d+(?:\.\d+)?)(.*)$/);
  if (!match) {
    return {
      prefix: '',
      target: 0,
      decimals: 0,
      suffix: value,
      hasNumeric: false,
    };
  }

  const [, prefix, numericPart, suffix] = match;
  const decimalIndex = numericPart.indexOf('.');
  const decimals = decimalIndex === -1 ? 0 : numericPart.length - decimalIndex - 1;

  return {
    prefix,
    target: Number.parseFloat(numericPart),
    decimals,
    suffix,
    hasNumeric: true,
  };
};

export const CountUpMetric: React.FC<CountUpMetricProps> = ({
  value,
  duration = 1200,
  className = '',
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const parsed = useMemo(() => parseMetricValue(value), [value]);
  const [hasStarted, setHasStarted] = useState(false);
  const [displayValue, setDisplayValue] = useState<string>(value);

  const elementRef = useRef<HTMLSpanElement | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (prefersReducedMotion || !parsed.hasNumeric) {
      setDisplayValue(value);
      return;
    }

    const node = elementRef.current;
    if (!node) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [parsed.hasNumeric, prefersReducedMotion, value]);

  useEffect(() => {
    if (prefersReducedMotion || !parsed.hasNumeric) {
      setDisplayValue(value);
      return;
    }

    if (!hasStarted) {
      setDisplayValue(`${parsed.prefix}${(0).toFixed(parsed.decimals)}${parsed.suffix}`);
      return;
    }

    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = parsed.target * eased;

      setDisplayValue(
        `${parsed.prefix}${current.toFixed(parsed.decimals)}${parsed.suffix}`
      );

      if (progress < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        rafRef.current = null;
        setDisplayValue(value);
      }
    };

    rafRef.current = window.requestAnimationFrame(step);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [duration, hasStarted, parsed, prefersReducedMotion, value]);

  return (
    <span ref={elementRef} className={`tabular-nums ${className}`}>
      {displayValue}
    </span>
  );
};
