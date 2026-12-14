import React, { useEffect, useMemo, useRef, useState } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

interface RotatingRoleTextProps {
  words: string[];
  intervalMs?: number;
  className?: string;
}

export const RotatingRoleText: React.FC<RotatingRoleTextProps> = ({
  words,
  intervalMs = 2800,
  className = '',
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [exitingIndex, setExitingIndex] = useState<number | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const longestWord = useMemo(
    () => words.reduce((longest, word) => (word.length > longest.length ? word : longest), ''),
    [words]
  );

  useEffect(() => {
    if (prefersReducedMotion || words.length <= 1) {
      setActiveIndex(0);
      setExitingIndex(null);
      return;
    }

    const advance = () => {
      if (document.hidden) {
        return;
      }

      setActiveIndex((prev) => {
        setExitingIndex(prev);
        if (timeoutRef.current !== null) {
          window.clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = window.setTimeout(() => {
          setExitingIndex(null);
          timeoutRef.current = null;
        }, 400);
        return (prev + 1) % words.length;
      });
    };

    const intervalId = window.setInterval(advance, intervalMs);

    return () => {
      window.clearInterval(intervalId);
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [intervalMs, prefersReducedMotion, words]);

  if (words.length === 0) {
    return null;
  }

  if (prefersReducedMotion || words.length === 1) {
    return <span className={`inline-block ${className}`}>{words[0]}</span>;
  }

  return (
    <span className={`relative inline-grid overflow-hidden align-bottom ${className}`}>
      <span className="col-start-1 row-start-1 invisible pointer-events-none select-none whitespace-nowrap">
        {longestWord}
      </span>
      {exitingIndex !== null && (
        <span
          key={`exit-${exitingIndex}`}
          aria-hidden="true"
          className="col-start-1 row-start-1 whitespace-nowrap animate-role-slot-out"
        >
          {words[exitingIndex]}
        </span>
      )}
      <span
        key={`active-${activeIndex}`}
        className="col-start-1 row-start-1 whitespace-nowrap animate-role-slot-in"
      >
        {words[activeIndex]}
      </span>
    </span>
  );
};
