import React, { useEffect, useMemo, useRef, useState } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

interface ScrollRevealParagraphProps {
  text: string;
  className?: string;
}

export const ScrollRevealParagraph: React.FC<ScrollRevealParagraphProps> = ({
  text,
  className = '',
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const words = useMemo(() => text.trim().split(/\s+/), [text]);
  const [progress, setProgress] = useState<number>(prefersReducedMotion ? 1 : 0);

  const paragraphRef = useRef<HTMLParagraphElement | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (prefersReducedMotion) {
      setProgress(1);
      return;
    }

    const updateProgress = () => {
      rafRef.current = null;
      const node = paragraphRef.current;
      if (!node) {
        return;
      }

      const rect = node.getBoundingClientRect();
      const viewportHeight = window.innerHeight || 1;
      const startY = viewportHeight * 0.9;
      const endY = viewportHeight * 0.35;
      const next = (startY - rect.top) / (startY - endY);
      setProgress(Math.min(Math.max(next, 0), 1));
    };

    const scheduleUpdate = () => {
      if (rafRef.current !== null) {
        return;
      }
      rafRef.current = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [prefersReducedMotion]);

  const totalWords = words.length;

  return (
    <p ref={paragraphRef} className={className}>
      {words.map((word, index) => {
        const threshold = totalWords > 1 ? index / totalWords : 0;
        const isLit = prefersReducedMotion || progress >= threshold;
        return (
          <React.Fragment key={`${word}-${index}`}>
            <span
              className={`transition-colors duration-300 ${
                isLit ? 'text-slate-200' : 'text-slate-600'
              }`}
            >
              {word}
            </span>
            {index < totalWords - 1 ? ' ' : null}
          </React.Fragment>
        );
      })}
    </p>
  );
};
