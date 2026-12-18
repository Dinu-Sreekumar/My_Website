import React, { useCallback, useEffect, useRef, useState } from 'react';
import { projectsData } from '../../data/index';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

type AttackKind = 'FLOOD' | 'SCAN';
type SimulationState = 'NORMAL' | AttackKind;

interface AsciiTelemetryCanvasProps {
  className?: string;
  onOpenArgusSpecs?: () => void;
}

interface PointerState {
  active: boolean;
  normX: number;
  normY: number;
  strength: number;
}

const TARGET_FRAME_MS = 1000 / 30;
const ATTACK_DURATION_MS = 4500;
const CELL_W = 9.5;
const CELL_H = 16;

const NORMAL_PACKETS = '·-=>>+';
const FLOOD_PACKETS = '###@@@%%%!!*';
const SCAN_TOKENS = [':22', ':80', ':443', 'SYN', '>>>', '###'];

export const AsciiTelemetryCanvas: React.FC<AsciiTelemetryCanvasProps> = ({
  className = '',
  onOpenArgusSpecs,
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [simState, setSimState] = useState<SimulationState>('NORMAL');

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simStateRef = useRef<SimulationState>(simState);
  const reducedMotionRef = useRef<boolean>(prefersReducedMotion);
  const isVisibleRef = useRef<boolean>(false);
  const rafRef = useRef<number | null>(null);
  const attackTimeoutRef = useRef<number | null>(null);
  const lastRenderTimeRef = useRef<number>(0);
  const simTimeRef = useRef<number>(1.8);
  const pointerRef = useRef<PointerState>({
    active: false,
    normX: 0.5,
    normY: 0.5,
    strength: 0,
  });

  simStateRef.current = simState;
  reducedMotionRef.current = prefersReducedMotion;

  const drawTextRun = (
    ctx: CanvasRenderingContext2D,
    text: string,
    startCol: number,
    row: number,
    offsetX: number,
    offsetY: number,
    color: string
  ) => {
    ctx.fillStyle = color;
    for (let i = 0; i < text.length; i++) {
      ctx.fillText(text[i], offsetX + (startCol + i) * CELL_W, offsetY + row * CELL_H);
    }
  };

  const drawFrame = useCallback((timeSec: number) => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const rect = canvas.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    if (width <= 0 || height <= 0) {
      return;
    }

    ctx.clearRect(0, 0, width, height);
    ctx.font = '600 11.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const cols = Math.max(24, Math.floor(width / CELL_W));
    const rows = Math.max(12, Math.floor(height / CELL_H));
    const offsetX = (width - cols * CELL_W) * 0.5 + CELL_W * 0.5;
    const offsetY = (height - rows * CELL_H) * 0.5 + CELL_H * 0.5;

    const currentSim = simStateRef.current;
    const isAttack = currentSim !== 'NORMAL';
    const isCompact = cols < 64;

    const leftLabels = isCompact
      ? ['[node-01]', '[node-02]', '[node-03]']
      : ['[edge-node-01]', '[edge-node-02]', '[edge-node-03]'];
    const leftLabelWidth = leftLabels[0].length;
    const leftStartCol = 1;

    const aggWidth = isCompact ? 11 : 24;
    const aggStartCol = cols - aggWidth - 1;

    const laneStartCol = leftStartCol + leftLabelWidth + 1;
    const laneEndCol = aggStartCol - 1;
    const laneLen = Math.max(4, laneEndCol - laneStartCol);

    const laneRows = [
      Math.max(2, Math.floor(rows * 0.22)),
      Math.max(5, Math.floor(rows * 0.5)),
      Math.max(8, Math.min(rows - 3, Math.floor(rows * 0.78))),
    ];

    const pointer = pointerRef.current;
    const pointerCol = pointer.normX * cols;
    const pointerRow = pointer.normY * rows;
    const pointerStrength = pointer.strength;

    const headerLabel = isCompact
      ? 'NFStream + Scapy'
      : 'NFStream + Scapy FloodTracker';
    if (laneLen >= headerLabel.length) {
      const headerCol = laneStartCol + Math.floor((laneLen - headerLabel.length) / 2);
      drawTextRun(
        ctx,
        headerLabel,
        headerCol,
        Math.max(0, laneRows[0] - 2),
        offsetX,
        offsetY,
        isAttack ? '#fbbf24' : '#475569'
      );
    }

    laneRows.forEach((laneRow, nodeIdx) => {
      const isTargetNode = isAttack && nodeIdx === 1;
      const nodeLabel = leftLabels[nodeIdx];

      drawTextRun(
        ctx,
        nodeLabel[0],
        leftStartCol,
        laneRow,
        offsetX,
        offsetY,
        isTargetNode ? '#f43f5e' : '#00d2b4'
      );
      drawTextRun(
        ctx,
        nodeLabel.slice(1, -1),
        leftStartCol + 1,
        laneRow,
        offsetX,
        offsetY,
        isTargetNode ? '#fecdd3' : '#cbd5e1'
      );
      drawTextRun(
        ctx,
        nodeLabel[nodeLabel.length - 1],
        leftStartCol + nodeLabel.length - 1,
        laneRow,
        offsetX,
        offsetY,
        isTargetNode ? '#f43f5e' : '#00d2b4'
      );

      for (let c = laneStartCol; c < laneEndCol; c++) {
        const rel = c - laneStartCol;
        const dx = c - pointerCol;
        const dy = (laneRow - pointerRow) * 1.4;
        const cursorDist = Math.sqrt(dx * dx + dy * dy);
        const cursorBoost =
          pointerStrength > 0.02 && cursorDist < 8
            ? (1 - cursorDist / 8) * pointerStrength
            : 0;

        let ch = '·';
        let color = '#334155';

        if (isTargetNode) {
          if (currentSim === 'FLOOD') {
            const wave = Math.sin(rel * 0.65 - timeSec * 15);
            const burst = Math.cos(rel * 0.3 - timeSec * 9);
            const density = (wave + burst + 2) * 0.25 + cursorBoost * 0.4;
            const charIdx = Math.min(
              FLOOD_PACKETS.length - 1,
              Math.floor(density * FLOOD_PACKETS.length)
            );
            ch = FLOOD_PACKETS[Math.max(0, charIdx)];
            color = density > 0.62 ? '#f43f5e' : '#fbbf24';
          } else {
            const scanPhase = Math.floor(timeSec * 16);
            const packetSpan = 6;
            const slot = (rel - scanPhase + 1000) % packetSpan;
            if (slot === 0 || slot === 1 || slot === 2) {
              const token = SCAN_TOKENS[(nodeIdx + Math.floor((rel + scanPhase) / packetSpan)) % SCAN_TOKENS.length];
              ch = token[slot] ?? '>';
              color = slot === 0 ? '#f43f5e' : '#fbbf24';
            } else {
              ch = '-';
              color = cursorBoost > 0.2 ? '#fbbf24' : '#475569';
            }
          }
        } else {
          const speed = 7 + nodeIdx * 1.6;
          const phase = Math.floor(timeSec * speed + nodeIdx * 5);
          const packetPos = (rel - phase + 1000) % 9;

          if (packetPos === 0 || packetPos === 1 || packetPos === 2) {
            const idx = (rel + phase) % NORMAL_PACKETS.length;
            ch = NORMAL_PACKETS[idx];
            color = packetPos === 2 ? '#00d2b4' : '#38bdf8';
          } else if (cursorBoost > 0.25) {
            ch = cursorBoost > 0.55 ? '+' : '=';
            color = '#00d2b4';
          } else {
            ch = rel % 2 === 0 ? '-' : '·';
            color = '#334155';
          }
        }

        if (cursorBoost > 0.45 && !isTargetNode) {
          color = '#00d2b4';
        }

        ctx.fillStyle = color;
        ctx.fillText(ch, offsetX + c * CELL_W, offsetY + laneRow * CELL_H);

        const syncRow = laneRow + 1;
        if (syncRow < rows - 1) {
          const syncPhase = Math.floor(timeSec * 5.5 + nodeIdx * 3);
          const syncPos = (rel + syncPhase) % 12;
          if (syncPos === 0 || syncPos === 1) {
            ctx.fillStyle = isTargetNode ? '#38bdf8' : '#0ea5e9';
            ctx.fillText(
              syncPos === 0 ? '<' : '-',
              offsetX + c * CELL_W,
              offsetY + syncRow * CELL_H
            );
          } else if (cursorBoost > 0.35 && rel % 3 === 0) {
            ctx.fillStyle = '#38bdf8';
            ctx.fillText('*', offsetX + c * CELL_W, offsetY + syncRow * CELL_H);
          }
        }
      }
    });

    if (pointerStrength > 0.15 && !isCompact) {
      const probeTag = '[NFStream]';
      const probeCol = Math.min(
        Math.max(laneStartCol, Math.round(pointerCol - probeTag.length / 2)),
        Math.max(laneStartCol, laneEndCol - probeTag.length)
      );
      const probeRow = Math.min(
        Math.max(1, Math.round(pointerRow - 1)),
        rows - 2
      );
      if (!laneRows.includes(probeRow)) {
        drawTextRun(
          ctx,
          probeTag,
          probeCol,
          probeRow,
          offsetX,
          offsetY,
          isAttack ? '#fbbf24' : '#00d2b4'
        );
      }
    }

    const boxTop = Math.max(1, laneRows[0] - 1);
    const boxBottom = Math.min(rows - 2, laneRows[2] + 1);
    const boxBorderColor = isAttack ? '#f43f5e' : '#00d2b4';
    const topBorder = `+${'-'.repeat(aggWidth - 2)}+`;

    drawTextRun(ctx, topBorder, aggStartCol, boxTop, offsetX, offsetY, boxBorderColor);
    drawTextRun(ctx, topBorder, aggStartCol, boxBottom, offsetX, offsetY, boxBorderColor);

    const innerWidth = aggWidth - 2;
    const centerBoxRow = laneRows[1];

    for (let r = boxTop + 1; r < boxBottom; r++) {
      ctx.fillStyle = boxBorderColor;
      ctx.fillText('|', offsetX + aggStartCol * CELL_W, offsetY + r * CELL_H);
      ctx.fillText(
        '|',
        offsetX + (aggStartCol + aggWidth - 1) * CELL_W,
        offsetY + r * CELL_H
      );

      let lineText = '';
      let lineColor = '#94a3b8';

      if (isCompact) {
        if (r === centerBoxRow - 1) {
          lineText = 'flwr-agg';
          lineColor = '#e2e8f0';
        } else if (r === centerBoxRow) {
          lineText = isAttack ? 'ALERT!' : 'Round #14';
          lineColor = isAttack ? '#f43f5e' : '#00d2b4';
        } else if (r === centerBoxRow + 1) {
          lineText = 'F1:0.98';
          lineColor = '#38bdf8';
        }
      } else {
        if (r === laneRows[0]) {
          lineText = 'flwr-aggregator';
          lineColor = '#f8fafc';
        } else if (r === laneRows[0] + 1) {
          lineText = 'FedAvg · Round #14';
          lineColor = '#38bdf8';
        } else if (r === centerBoxRow) {
          lineText = isAttack
            ? currentSim === 'FLOOD'
              ? 'SYN FLOOD MITIGATED'
              : 'PORT SCAN MITIGATED'
            : 'Global F1: 0.98';
          lineColor = isAttack ? '#fbbf24' : '#00d2b4';
        } else if (r === laneRows[2]) {
          lineText = isAttack ? 'node-02 quarantined' : '3/3 nodes synced';
          lineColor = isAttack ? '#fda4af' : '#94a3b8';
        }
      }

      if (lineText) {
        const clipped = lineText.slice(0, innerWidth);
        const padLeft = Math.max(0, Math.floor((innerWidth - clipped.length) / 2));
        drawTextRun(
          ctx,
          clipped,
          aggStartCol + 1 + padLeft,
          r,
          offsetX,
          offsetY,
          lineColor
        );
      }
    }
  }, []);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startLoop = useCallback(() => {
    if (
      reducedMotionRef.current ||
      !isVisibleRef.current ||
      document.hidden ||
      rafRef.current !== null
    ) {
      return;
    }

    lastRenderTimeRef.current = performance.now();

    const tick = (now: number) => {
      if (reducedMotionRef.current || !isVisibleRef.current || document.hidden) {
        rafRef.current = null;
        return;
      }

      const deltaMs = now - lastRenderTimeRef.current;
      if (deltaMs >= TARGET_FRAME_MS) {
        const clampedDelta = Math.min(deltaMs, 100);
        lastRenderTimeRef.current = now;
        simTimeRef.current += clampedDelta * 0.001;

        const pointer = pointerRef.current;
        if (pointer.active) {
          pointer.strength = Math.min(1, pointer.strength + 0.18);
        } else if (pointer.strength > 0) {
          pointer.strength = Math.max(0, pointer.strength - 0.08);
        }

        drawFrame(simTimeRef.current);
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [drawFrame]);

  const clearAttackTimer = useCallback(() => {
    if (attackTimeoutRef.current !== null) {
      window.clearTimeout(attackTimeoutRef.current);
      attackTimeoutRef.current = null;
    }
  }, []);

  const triggerAttackBurst = useCallback(
    (kind: AttackKind) => {
      clearAttackTimer();
      setSimState(kind);
      attackTimeoutRef.current = window.setTimeout(() => {
        setSimState('NORMAL');
        attackTimeoutRef.current = null;
      }, ATTACK_DURATION_MS);
    },
    [clearAttackTimer]
  );

  const resetToNormal = useCallback(() => {
    clearAttackTimer();
    setSimState('NORMAL');
  }, [clearAttackTimer]);

  useEffect(() => {
    return clearAttackTimer;
  }, [clearAttackTimer]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) {
      return;
    }

    const syncCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetWidth = Math.floor(rect.width * dpr);
      const targetHeight = Math.floor(rect.height * dpr);
      if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;
      }
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      drawFrame(simTimeRef.current);
    };

    syncCanvasSize();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(syncCanvasSize);
      resizeObserver.observe(canvas);
    }

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        isVisibleRef.current = visible;
        if (visible) {
          drawFrame(simTimeRef.current);
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      stopLoop();
      resizeObserver?.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [drawFrame, startLoop, stopLoop]);

  useEffect(() => {
    if (prefersReducedMotion) {
      stopLoop();
      pointerRef.current.active = false;
      pointerRef.current.strength = 0;
      drawFrame(simTimeRef.current);
    } else {
      drawFrame(simTimeRef.current);
      startLoop();
    }
  }, [drawFrame, prefersReducedMotion, startLoop, stopLoop]);

  useEffect(() => {
    drawFrame(simTimeRef.current);
  }, [drawFrame, simState]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (prefersReducedMotion) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }
    pointerRef.current.normX = Math.min(
      Math.max((e.clientX - rect.left) / rect.width, 0),
      1
    );
    pointerRef.current.normY = Math.min(
      Math.max((e.clientY - rect.top) / rect.height, 0),
      1
    );
    pointerRef.current.active = true;
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  const handleOpenSpecs = () => {
    if (onOpenArgusSpecs) {
      onOpenArgusSpecs();
      return;
    }

    const argus = projectsData.find((p) => p.id === 'argus-fl');
    if (!argus) {
      return;
    }
    const url = new URL(window.location.href);
    url.searchParams.set('project', argus.id);
    window.history.replaceState(null, '', url.toString());
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  const isAlert = simState !== 'NORMAL';

  return (
    <div
      ref={containerRef}
      className={`glass-card hover:!transform-none rounded-2xl overflow-hidden border transition-colors duration-300 bg-[#080c14]/90 ${
        isAlert
          ? 'border-rose-500/50 shadow-[0_0_28px_-8px_rgba(244,63,94,0.35)]'
          : 'border-slate-800/80'
      } ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-slate-800/80 bg-[#060910]/90">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
          </div>
          <span className="text-[11px] font-mono text-slate-400 truncate">
            telemetry@argus-fl:~ — live edge stream
          </span>
        </div>

        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Argus-FL telemetry simulation controls"
        >
          <button
            type="button"
            aria-pressed={simState === 'NORMAL'}
            onClick={resetToNormal}
            className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold tracking-wider transition-colors ${
              simState === 'NORMAL'
                ? 'bg-[#00d2b4]/15 text-[#00d2b4] border border-[#00d2b4]/35'
                : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            NORMAL
          </button>
          <button
            type="button"
            aria-pressed={simState === 'FLOOD'}
            onClick={() => triggerAttackBurst('FLOOD')}
            className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold tracking-wider transition-colors ${
              simState === 'FLOOD'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50'
                : 'bg-slate-900/80 text-slate-300 hover:text-rose-300 hover:border-rose-500/40 border border-slate-800'
            }`}
          >
            Inject SYN Flood
          </button>
          <button
            type="button"
            aria-pressed={simState === 'SCAN'}
            onClick={() => triggerAttackBurst('SCAN')}
            className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold tracking-wider transition-colors ${
              simState === 'SCAN'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                : 'bg-slate-900/80 text-slate-300 hover:text-amber-300 hover:border-amber-500/40 border border-slate-800'
            }`}
          >
            Port Scan
          </button>
        </div>
      </div>

      <div className="relative w-full h-56 sm:h-64 bg-[#080c14]/85 overflow-hidden">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Interactive Argus-FL ${simState.toLowerCase()} packet inspection and federated learning simulator`}
          onClick={() => triggerAttackBurst(simState === 'SCAN' ? 'SCAN' : 'FLOOD')}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="block w-full h-full cursor-crosshair"
        />
      </div>

      <div
        className={`flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-t text-[11px] font-mono transition-colors ${
          isAlert
            ? 'bg-rose-950/35 border-rose-500/40 text-rose-200'
            : 'bg-[#060910]/90 border-slate-800/80 text-slate-400'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              isAlert ? 'bg-rose-500 animate-ping motion-reduce:animate-none' : 'bg-[#00d2b4]'
            }`}
          />
          <span className="truncate sm:whitespace-normal">
            {simState === 'FLOOD' ? (
              <span className="text-rose-200 font-semibold">
                [ALERT] SYN Flood detected on edge-node-02 · F1: 0.98 · Mitigated via Flower FL
              </span>
            ) : simState === 'SCAN' ? (
              <span className="text-amber-200 font-semibold">
                [ALERT] Nmap SYN Port Scan detected on edge-node-02 · F1: 0.98
              </span>
            ) : (
              <span>
                <span className="text-[#00d2b4] font-bold">[OK]</span> 3/3 Edge Nodes Synced · Flower (flwr) Round #14 · Global F1: 0.98 · Click canvas or &quot;Inject Attack&quot; to simulate
              </span>
            )}
          </span>
        </div>

        <button
          type="button"
          onClick={handleOpenSpecs}
          className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-[#00d2b4] hover:text-cyan-300 transition-colors shrink-0"
        >
          <span>Open Argus-FL Specs &rarr;</span>
        </button>
      </div>
    </div>
  );
};
