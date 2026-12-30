import React, { useEffect, useRef, useState } from 'react';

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

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  beforeImage,
  afterImage,
  beforeLabel = 'View 01',
  afterLabel = 'View 02',
  alt,
  initialPosition = 50,
  className = '',
}) => {
  const [position, setPosition] = useState<number>(() => clampPosition(initialPosition));
  const [isDragging, setIsDragging] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);

  useEffect(() => {
    setPosition(clampPosition(initialPosition));
  }, [initialPosition]);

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
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) {
      return;
    }

    activePointerIdRef.current = null;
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
      className={`relative aspect-video overflow-hidden rounded-lg border border-slate-800 bg-slate-950 select-none touch-none cursor-ew-resize focus:outline-none focus:ring-2 focus:ring-[#00d2b4]/60 ${className}`}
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
          isDragging ? '' : 'transition-transform duration-100 ease-out'
        }`}
      >
        <div className="absolute inset-y-0 left-0 -translate-x-1/2 flex items-center justify-center">
          <div className="w-[2px] h-full bg-[#00d2b4]" />
          <div className="absolute w-9 h-9 rounded-full bg-[#080c14] border-2 border-[#00d2b4] text-[#00d2b4] shadow-md shadow-black/50 flex items-center justify-center">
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
  );
};
