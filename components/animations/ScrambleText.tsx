import React, { useCallback, useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

interface ScrambleTextProps {
  text: string;
  duration?: number;
  triggerOnMount?: boolean;
  triggerOnHover?: boolean;
  className?: string;
}

const GLYPHS = '!<>-_\\/[]{}—=+*^?#01';

export const ScrambleText: React.FC<ScrambleTextProps> = ({
  text,
  duration = 850,
  triggerOnMount = false,
  triggerOnHover = false,
  className = '',
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [displayText, setDisplayText] = useState<string>(text);
  const rafRef = useRef<number | null>(null);

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const runScramble = useCallback(() => {
    if (prefersReducedMotion || duration <= 0) {
      setDisplayText(text);
      return;
    }

    stopAnimation();
    const startTime = performance.now();
    const length = text.length;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const revealedCount = Math.floor(progress * length);

      let next = '';
      for (let i = 0; i < length; i++) {
        const char = text[i];
        if (/\s/.test(char) || i < revealedCount) {
          next += char;
        } else {
          next += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }

      setDisplayText(next);

      if (progress < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        setDisplayText(text);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [duration, prefersReducedMotion, stopAnimation, text]);

  useEffect(() => {
    if (triggerOnMount && !prefersReducedMotion) {
      runScramble();
    } else {
      setDisplayText(text);
    }

    return stopAnimation;
  }, [prefersReducedMotion, runScramble, stopAnimation, text, triggerOnMount]);

  return (
    <span
      className={`tabular-nums ${className}`}
      onMouseEnter={triggerOnHover ? runScramble : undefined}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{displayText}</span>
    </span>
  );
};
