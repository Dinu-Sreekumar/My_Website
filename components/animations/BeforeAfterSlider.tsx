import React, { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

interface BeforeAfterSliderProps {
  beforeImage: string;
  afterImage: string;
  beforeLabel?: string;
  afterLabel?: string;
  alt: string;
  initialPosition?: number;
  className?: string;
}

const clampPosition = (value: number): number => Math.min(100, Math.max(0, value));
const clampTilt = (value: number): number => Math.min(10, Math.max(-10, value));

const isCoarsePointer = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(pointer: coarse)').matches;

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  beforeImage,
  afterImage,
  beforeLabel = 'View 01',
  afterLabel = 'View 02',
  alt,
  initialPosition = 50,
  className = '',
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [position, setPosition] = useState<number>(() => clampPosition(initialPosition));
  const [isDragging, setIsDragging] = useState(false);
  const [tiltDeg, setTiltDeg] = useState(0);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const lastPointerRef = useRef<{ x: number; time: number } | null>(null);
  const tiltResetTimeoutRef = useRef<number | null>(null);

  const clearTiltResetTimeout = () => {
    if (tiltResetTimeoutRef.current !== null) {
      window.clearTimeout(tiltResetTimeoutRef.current);
      tiltResetTimeoutRef.current = null;
    }
  };

  useEffect(() => {
    setPosition(clampPosition(initialPosition));
  }, [initialPosition]);

  useEffect(() => {
    if (prefersReducedMotion) {
      clearTiltResetTimeout();
      setTiltDeg(0);
    }
  }, [prefersReducedMotion]);

  useEffect(() => {
    return () => {
      clearTiltResetTimeout();
    };
  }, []);

  const updatePositionFromClientX = (clientX: number) => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const rect = container.getBoundingClientRect();
    if (rect.width <= 0) {
      return;
    }

    const percent = ((clientX - rect.left) / rect.width) * 100;
    setPosition(clampPosition(percent));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) {
      return;
    }

    activePointerIdRef.current = e.pointerId;
    lastPointerRef.current = { x: e.clientX, time: performance.now() };
    clearTiltResetTimeout();
    setTiltDeg(0);
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
    }
    updatePositionFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) {
      return;
    }

    updatePositionFromClientX(e.clientX);

    if (prefersReducedMotion || e.pointerType !== 'mouse' || isCoarsePointer()) {
      setTiltDeg(0);
      return;
    }

    const now = performance.now();
    const last = lastPointerRef.current;
    if (last) {
      const dt = now - last.time;
      if (dt > 0) {
        const velocity = (e.clientX - last.x) / dt;
        setTiltDeg(clampTilt(-velocity * 7));
      }
      clearTiltResetTimeout();
      tiltResetTimeoutRef.current = window.setTimeout(() => {
        setTiltDeg(0);
        tiltResetTimeoutRef.current = null;
      }, 120);
    }
    lastPointerRef.current = { x: e.clientX, time: now };
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) {
      return;
    }

    activePointerIdRef.current = null;
    lastPointerRef.current = null;
    clearTiltResetTimeout();
    setTiltDeg(0);
    setIsDragging(false);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      setPosition((prev) => clampPosition(prev - 5));
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      setPosition((prev) => clampPosition(prev + 5));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setPosition(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setPosition(100);
    }
  };

  const badgeEdgeShift =
    position < 8 ? (8 - position) * 2.5 : position > 92 ? -(position - 92) * 2.5 : 0;

  return (
    <div
      ref={containerRef}
      role="slider"
      tabIndex={0}
      aria-label={`${alt} comparison slider`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(position)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onKeyDown={handleKeyDown}
      className={`relative aspect-video overflow-hidden rounded-lg border border-slate-800 bg-slate-950 select-none touch-none cursor-ew-resize focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00d2b4]/60 ${className}`}
    >
      <img
        src={afterImage}
        alt={`${alt} - ${afterLabel}`}
        draggable={false}
        className="w-full h-full object-cover pointer-events-none"
      />

      <img
        src={beforeImage}
        alt={`${alt} - ${beforeLabel}`}
        draggable={false}
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />

      <span className="pointer-events-none absolute top-3 left-3 z-10 px-2.5 py-1 rounded-md text-[11px] font-mono font-bold bg-[#080c14]/90 text-[#00d2b4] border border-[#00d2b4]/35">
        {beforeLabel}
      </span>

      <span className="pointer-events-none absolute top-3 right-3 z-10 px-2.5 py-1 rounded-md text-[11px] font-mono font-bold bg-[#080c14]/90 text-slate-200 border border-slate-600/80">
        {afterLabel}
      </span>

      <div
        aria-hidden="true"
        style={{ transform: `translate3d(${position}%, 0, 0)` }}
        className={`pointer-events-none absolute inset-0 z-20 ${
          isDragging || prefersReducedMotion ? '' : 'transition-transform duration-100 ease-out'
        }`}
      >
        <div className="absolute inset-y-0 left-0 -translate-x-1/2 flex items-center justify-center">
          <div className="w-[2px] h-full bg-[#00d2b4]" />
          <div className="relative flex items-center justify-center">
            <div
              className="pointer-events-none absolute bottom-full left-1/2 mb-2.5"
              style={{ transform: `translate3d(calc(-50% + ${badgeEdgeShift}px), 0, 0)` }}
            >
              <div
                style={{
                  transform: `rotate(${prefersReducedMotion ? 0 : tiltDeg}deg)`,
                  transformOrigin: '50% 100%',
                }}
                className={`px-2 py-0.5 rounded-md bg-[#080c14]/95 border border-[#00d2b4]/50 text-[10px] font-mono font-bold text-[#00d2b4] shadow-md shadow-black/50 whitespace-nowrap ${
                  prefersReducedMotion ? '' : 'transition-transform duration-150 ease-out'
                }`}
              >
                {Math.round(position)}%
              </div>
            </div>
            <div className="w-9 h-9 rounded-full bg-[#080c14] border-2 border-[#00d2b4] text-[#00d2b4] shadow-md shadow-black/50 flex items-center justify-center">
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.25}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m9 18-6-6 6-6" />
                <path d="m15 6 6 6-6 6" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
