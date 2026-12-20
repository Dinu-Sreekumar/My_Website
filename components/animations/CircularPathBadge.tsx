import React, { useId } from 'react';

interface CircularPathBadgeProps {
  text: string;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}

export const CircularPathBadge: React.FC<CircularPathBadgeProps> = ({
  text,
  size = 96,
  className = '',
  style,
}) => {
  const pathId = useId();

  return (
    <div
      aria-hidden="true"
      style={{ width: size, height: size, ...style }}
      className={`pointer-events-none select-none rounded-full bg-[#0d1320] border border-slate-700/80 shadow-md shadow-black/40 flex items-center justify-center ${className}`}
    >
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full animate-spin-slow"
      >
        <defs>
          <path
            id={pathId}
            d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
          />
        </defs>
        <text
          fill="#00d2b4"
          fontSize="7.4"
          fontWeight="700"
          letterSpacing="1.55"
          className="font-mono uppercase"
        >
          <textPath href={`#${pathId}`} startOffset="0%">
            {text}
          </textPath>
        </text>
      </svg>
      <span className="absolute w-2 h-2 rounded-full bg-[#00d2b4]" />
    </div>
  );
};
