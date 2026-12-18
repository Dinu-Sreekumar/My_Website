import React, { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

interface ArchitectureLayer {
  id: string;
  layerCode: string;
  title: string;
  stack: string;
  callout: string;
  note: string;
  accentBorder: string;
  accentActiveBorder: string;
  accentBadge: string;
  accentDot: string;
  accentLine: string;
}

const ARCHITECTURE_LAYERS: ArchitectureLayer[] = [
  {
    id: 'layer-04',
    layerCode: 'LAYER 04 · TOP',
    title: 'Presentation & Command Layer',
    stack: 'React 19 · Next.js App Router · Tailwind CSS',
    callout: 'Socket.IO / REST',
    note: 'Streams live telemetry, interactive command centers, and sub-frame responsive UI updates.',
    accentBorder: 'border-[#00d2b4]/30',
    accentActiveBorder: 'border-[#00d2b4]/75 shadow-[0_0_24px_-6px_rgba(0,210,180,0.35)]',
    accentBadge: 'text-[#00d2b4] bg-[#00d2b4]/10 border-[#00d2b4]/30',
    accentDot: 'bg-[#00d2b4] shadow-[0_0_10px_#00d2b4]',
    accentLine: 'from-[#00d2b4]/80 to-[#0ea5e9]/70',
  },
  {
    id: 'layer-03',
    layerCode: 'LAYER 03',
    title: 'Generative & Federated Intelligence',
    stack: 'Google Gemini 2.5 Flash RAG · Flower (flwr) · TensorFlow',
    callout: 'Zero-Raw-Data FL',
    note: 'Coordinates decentralized Flower (flwr) weight aggregation and Gemini RAG synthesis without exposing raw edge data.',
    accentBorder: 'border-[#0ea5e9]/30',
    accentActiveBorder: 'border-[#0ea5e9]/75 shadow-[0_0_24px_-6px_rgba(14,165,233,0.35)]',
    accentBadge: 'text-[#38bdf8] bg-[#0ea5e9]/10 border-[#0ea5e9]/30',
    accentDot: 'bg-[#0ea5e9] shadow-[0_0_10px_#0ea5e9]',
    accentLine: 'from-[#0ea5e9]/80 to-[#6366f1]/70',
  },
  {
    id: 'layer-02',
    layerCode: 'LAYER 02',
    title: 'High-Speed Telemetry & Storage',
    stack: 'FastAPI · SQLite WAL (<5ms) · NFStream & Scapy',
    callout: '<5ms WAL',
    note: 'Persists concurrent event logs via SQLite Write-Ahead Logging while NFStream and Scapy inspect live packet flows.',
    accentBorder: 'border-[#6366f1]/30',
    accentActiveBorder: 'border-[#6366f1]/75 shadow-[0_0_24px_-6px_rgba(99,102,241,0.35)]',
    accentBadge: 'text-[#818cf8] bg-[#6366f1]/10 border-[#6366f1]/30',
    accentDot: 'bg-[#6366f1] shadow-[0_0_10px_#6366f1]',
    accentLine: 'from-[#6366f1]/80 to-emerald-400/70',
  },
  {
    id: 'layer-01',
    layerCode: 'LAYER 01 · BASE',
    title: 'POSIX Kernel & Edge Substrate',
    stack: 'Linux procfs · Raw TCP Sockets · C / Python · Docker',
    callout: 'POSIX procfs',
    note: 'Collects unprivileged Linux procfs metrics and raw TCP socket probes inside isolated containerized edge nodes.',
    accentBorder: 'border-emerald-400/30',
    accentActiveBorder: 'border-emerald-400/75 shadow-[0_0_24px_-6px_rgba(52,211,153,0.35)]',
    accentBadge: 'text-emerald-400 bg-emerald-500/10 border-emerald-400/30',
    accentDot: 'bg-emerald-400 shadow-[0_0_10px_#34d399]',
    accentLine: 'from-emerald-400/80 to-emerald-400/20',
  },
];

export const ExplodedArchitectureStack: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [progress, setProgress] = useState<number>(prefersReducedMotion ? 1 : 0);
  const [activeLayerId, setActiveLayerId] = useState<string>(ARCHITECTURE_LAYERS[0].id);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (prefersReducedMotion) {
      setProgress(1);
      return;
    }

    const updateProgress = () => {
      rafRef.current = null;
      const node = containerRef.current;
      if (!node) {
        return;
      }

      const rect = node.getBoundingClientRect();
      const viewportHeight = window.innerHeight || 1;
      const startY = viewportHeight * 0.88;
      const endY = viewportHeight * 0.28;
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

  const effectiveProgress = prefersReducedMotion ? 1 : progress;
  const activeLayer =
    ARCHITECTURE_LAYERS.find((layer) => layer.id === activeLayerId) ??
    ARCHITECTURE_LAYERS[0];

  return (
    <div
      ref={containerRef}
      className={`glass-card hover:!transform-none rounded-2xl border border-slate-800/80 bg-[#080c14]/90 overflow-hidden ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-800/80 bg-[#060910]/90">
        <div className="space-y-0.5">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#00d2b4] block">
            SYSTEMS ARCHITECTURE STACK
          </span>
          <h3 className="text-base sm:text-lg font-bold text-white">
            4-Tier Full-Stack &amp; Edge AI Pipeline
          </h3>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
          <span className="px-2.5 py-1 rounded-md bg-slate-900/90 border border-slate-800">
            Expansion: {Math.round(effectiveProgress * 100)}%
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        <div className="relative pl-6 sm:pl-9 pb-8">
          <div
            aria-hidden="true"
            className="absolute left-2 sm:left-3.5 top-4 bottom-10 w-px bg-slate-800"
          />

          <div className="flex flex-col gap-2.5">
            {ARCHITECTURE_LAYERS.map((layer, index) => {
              const isSelected = layer.id === activeLayerId;
              const offsetY = prefersReducedMotion ? index * 10 : index * effectiveProgress * 10;
              const badgeOpacity = prefersReducedMotion ? 1 : 0.35 + effectiveProgress * 0.65;
              const badgeShiftX = prefersReducedMotion ? 0 : (1 - effectiveProgress) * 10;

              return (
                <div
                  key={layer.id}
                  style={{ transform: `translate3d(0, ${offsetY.toFixed(1)}px, 0)` }}
                  className="relative"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[21px] sm:-left-[27px] top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-[#080c14] transition-all duration-200 ${
                      isSelected ? `${layer.accentDot} scale-125` : 'bg-slate-600'
                    }`}
                  />
                  {index < ARCHITECTURE_LAYERS.length - 1 && (
                    <span
                      aria-hidden="true"
                      style={{
                        opacity: isSelected ? 1 : 0.25 + effectiveProgress * 0.45,
                      }}
                      className={`absolute -left-[16px] sm:-left-[22px] top-1/2 w-[2px] h-[calc(100%+18px)] bg-gradient-to-b ${layer.accentLine} transition-opacity duration-200`}
                    />
                  )}

                  <button
                    type="button"
                    onClick={() => setActiveLayerId(layer.id)}
                    onMouseEnter={() => setActiveLayerId(layer.id)}
                    onFocus={() => setActiveLayerId(layer.id)}
                    aria-pressed={isSelected}
                    className={`w-full text-left glass-card hover:!transform-none rounded-xl p-4 sm:px-5 sm:py-4 border transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isSelected ? layer.accentActiveBorder : layer.accentBorder
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-mono font-bold tracking-wider text-slate-400">
                          {layer.layerCode}
                        </span>
                        <span className="text-sm sm:text-base font-bold text-white">
                          {layer.title}
                        </span>
                      </div>
                      <p className="text-xs font-mono text-slate-300 leading-relaxed">
                        {layer.stack}
                      </p>
                    </div>

                    <span
                      style={{
                        opacity: badgeOpacity,
                        transform: `translate3d(${badgeShiftX.toFixed(1)}px, 0, 0)`,
                      }}
                      className={`self-start sm:self-center shrink-0 px-2.5 py-1 rounded-md border text-[11px] font-mono font-bold whitespace-nowrap ${layer.accentBadge}`}
                    >
                      {layer.callout}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="px-5 py-3 border-t border-slate-800/80 bg-[#060910]/90 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className={`w-2 h-2 rounded-full shrink-0 ${activeLayer.accentDot}`} />
          <span className="text-slate-200 truncate sm:whitespace-normal">
            <span className="text-[#00d2b4] font-bold">{activeLayer.title}:</span>{' '}
            {activeLayer.note}
          </span>
        </div>
        <span className="text-[10px] text-slate-500 uppercase tracking-wider shrink-0">
          Hover or click layer
        </span>
      </div>
    </div>
  );
};
