import React, { useEffect, useMemo, useRef, useState } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

export interface HeadingSegment {
  text: string;
  highlight?: boolean;
}

interface MaskedHeadingProps {
  segments: HeadingSegment[];
  variant?: 'mask-rise' | 'word-stagger';
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
}

export const MaskedHeading: React.FC<MaskedHeadingProps> = ({
  segments,
  variant = 'mask-rise',
  as = 'h2',
  className = '',
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isVisible, setIsVisible] = useState<boolean>(prefersReducedMotion);
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  const tokens = useMemo(() => {
    const result: Array<{ word: string; highlight: boolean }> = [];
    segments.forEach((segment) => {
      const splitWords = segment.text.trim().split(/\s+/).filter(Boolean);
      splitWords.forEach((word) => {
        result.push({ word, highlight: Boolean(segment.highlight) });
      });
    });
    return result;
  }, [segments]);

  useEffect(() => {
    if (prefersReducedMotion) {
      setIsVisible(true);
      return;
    }

    const node = headingRef.current;
    if (!node) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  const Tag = as;

  return (
    <Tag ref={headingRef} className={className}>
      {tokens.map((token, index) => {
        const revealed = prefersReducedMotion || isVisible;
        const delayMs =
          variant === 'word-stagger' ? index * 45 : index * 20;

        if (variant === 'mask-rise') {
          return (
            <React.Fragment key={`${token.word}-${index}`}>
              <span className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
                <span
                  style={{
                    transitionDelay: revealed ? `${delayMs}ms` : '0ms',
                    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className={`inline-block transition-transform duration-700 ${
                    revealed ? 'translate-y-0' : 'translate-y-[108%]'
                  } ${token.highlight ? 'gradient-text-primary' : ''}`}
                >
                  {token.word}
                </span>
              </span>
              {index < tokens.length - 1 ? ' ' : null}
            </React.Fragment>
          );
        }

        return (
          <React.Fragment key={`${token.word}-${index}`}>
            <span
              style={{
                transitionDelay: revealed ? `${delayMs}ms` : '0ms',
                transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className={`inline-block transition-[transform,opacity] duration-500 ${
                revealed ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
              } ${token.highlight ? 'gradient-text-primary' : ''}`}
            >
              {token.word}
            </span>
            {index < tokens.length - 1 ? ' ' : null}
          </React.Fragment>
        );
      })}
    </Tag>
  );
};
