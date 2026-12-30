import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Project } from '../types/index';
import { CloseIcon, GithubIcon, ExternalLinkIcon, CopyIcon, CheckIcon } from './icons/index';
import { BeforeAfterSlider } from './animations/index';
import { usePrefersReducedMotion } from './animations/usePrefersReducedMotion';

interface ProjectDetailsModalProps {
  project: Project | null;
  onClose: () => void;
}

const ProjectDetailsModal: React.FC<ProjectDetailsModalProps> = ({ project, onClose }) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [copied, setCopied] = useState(false);
  const [compareIndices, setCompareIndices] = useState<[number, number]>([0, 1]);
  const copyTimeoutRef = useRef<number | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const isOpen = project !== null;

  useEffect(() => {
    setCopied(false);
    setCompareIndices([0, 1]);
    return () => {
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
    };
  }, [project]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = 'unset';
      document.removeEventListener('keydown', handleKeyDown);
      const prevEl = previousFocusRef.current;
      previousFocusRef.current = null;
      if (prevEl) {
        window.requestAnimationFrame(() => {
          if (
            prevEl.isConnected &&
            !document.querySelector('[role="dialog"][aria-modal="true"]')
          ) {
            prevEl.focus({ preventScroll: true });
          }
        });
      }
    };
  }, [isOpen, onClose]);

  if (!project || typeof document === 'undefined') return null;

  const handleCopyDirectLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimeoutRef.current = null;
      }, 2000);
    } catch {
    }
  };

  const selectComparisonSlot = (slot: 'before' | 'after', index: number) => {
    setCompareIndices(([prevBefore, prevAfter]) => {
      if (slot === 'before') {
        if (index === prevBefore) return [prevBefore, prevAfter];
        return index === prevAfter ? [index, prevBefore] : [index, prevAfter];
      }
      if (index === prevAfter) return [prevBefore, prevAfter];
      return index === prevBefore ? [prevAfter, index] : [prevBefore, index];
    });
  };

  const images = project.images ?? [];
  const safeBeforeIdx = compareIndices[0] < images.length ? compareIndices[0] : 0;
  const safeAfterIdx =
    compareIndices[1] < images.length
      ? compareIndices[1]
      : images.length > 1
      ? 1
      : 0;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-details-modal-title"
    >
      <div
        className="relative max-w-3xl w-full max-h-[90vh] bg-[#0d1320] border border-slate-700/80 rounded-lg overflow-hidden shadow-xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#080c14]">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#00d2b4] bg-[#00d2b4]/10 px-2 py-0.5 rounded-md border border-[#00d2b4]/20">
              {project.badge || project.categoryLabel}
            </span>
            <h3 id="project-details-modal-title" className="text-xl font-bold text-white mt-1">
              {project.name}
            </h3>
            <p className="text-xs text-slate-400 font-medium">
              {project.tagline}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close modal"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* Main Media Preview (Video Demo or Screenshot) */}
          {project.videoUrl ? (
            <div className="relative rounded-lg overflow-hidden border border-slate-800 bg-[#05070d] aspect-video max-h-80">
              <video
                src={project.videoUrl}
                preload="metadata"
                controls
                autoPlay
                muted
                loop
                playsInline
                className="w-full h-full object-contain"
              >
                Your browser does not support the video tag.
              </video>
            </div>
          ) : images.length >= 2 ? (
            <div className="space-y-3">
              <BeforeAfterSlider
                key={project.id}
                beforeImage={images[safeBeforeIdx]}
                afterImage={images[safeAfterIdx]}
                beforeLabel={`View ${String(safeBeforeIdx + 1).padStart(2, '0')}`}
                afterLabel={`View ${String(safeAfterIdx + 1).padStart(2, '0')}`}
                alt={project.name}
                className="max-h-80"
              />
              {images.length > 2 && (
                <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#00d2b4] font-bold mr-1">
                      Left:
                    </span>
                    {images.map((img, idx) => (
                      <button
                        key={`left-${img}-${idx}`}
                        type="button"
                        onClick={() => selectComparisonSlot('before', idx)}
                        aria-label={`Set View ${String(idx + 1).padStart(2, '0')} as left comparison image`}
                        aria-pressed={safeBeforeIdx === idx}
                        className={`relative w-11 h-7 rounded-md overflow-hidden border transition-colors ${
                          safeBeforeIdx === idx
                            ? 'border-[#00d2b4] ring-1 ring-[#00d2b4]/50'
                            : 'border-slate-800 opacity-60 hover:opacity-100 hover:border-slate-600'
                        }`}
                      >
                        <img src={img} alt="" className="w-full h-full object-cover" />
                        <span className="absolute bottom-0 right-0 px-1 text-[9px] font-mono font-bold bg-[#080c14]/85 text-slate-200">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-300 font-bold mr-1">
                      Right:
                    </span>
                    {images.map((img, idx) => (
                      <button
                        key={`right-${img}-${idx}`}
                        type="button"
                        onClick={() => selectComparisonSlot('after', idx)}
                        aria-label={`Set View ${String(idx + 1).padStart(2, '0')} as right comparison image`}
                        aria-pressed={safeAfterIdx === idx}
                        className={`relative w-11 h-7 rounded-md overflow-hidden border transition-colors ${
                          safeAfterIdx === idx
                            ? 'border-slate-200 ring-1 ring-slate-200/40'
                            : 'border-slate-800 opacity-60 hover:opacity-100 hover:border-slate-600'
                        }`}
                      >
                        <img src={img} alt="" className="w-full h-full object-cover" />
                        <span className="absolute bottom-0 right-0 px-1 text-[9px] font-mono font-bold bg-[#080c14]/85 text-slate-200">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : images.length === 1 ? (
            <div className="relative rounded-lg overflow-hidden border border-slate-800 bg-slate-950 aspect-video max-h-72">
              <img
                src={images[0]}
                alt={project.name}
                className="w-full h-full object-cover"
              />
            </div>
          ) : null}

          {/* Detailed System Architecture Description */}
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
              System Specification & Architecture:
            </h4>
            <p className="text-sm text-slate-300 leading-relaxed">
              {project.description}
            </p>
          </div>

          {/* Key Architectural Highlights */}
          {project.highlights && project.highlights.length > 0 && (
            <div>
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
                Core Engineering Benchmarks:
              </h4>
              <div className="space-y-2 p-4 rounded-md bg-[#080c14]/80 border border-slate-800">
                {project.highlights.map((hl, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-xs text-slate-200">
                    <span className="text-[#00d2b4] font-mono leading-snug flex-shrink-0" aria-hidden="true">›</span>
                    <span>{hl}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tech Stack */}
          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
              Technologies & Frameworks:
            </h4>
            <div className="flex flex-wrap gap-2">
              {project.skills.map((skill) => (
                <span
                  key={skill}
                  className="text-xs font-mono font-medium px-2.5 py-1 rounded-md bg-slate-800 text-slate-200 border border-slate-700"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-[#080c14] flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-mono text-slate-400">
            {project.tier}
          </span>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyDirectLink}
              className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors ${
                copied
                  ? 'border-[#00d2b4]/60 bg-[#00d2b4]/15 text-[#00d2b4]'
                  : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-[#00d2b4]/50 hover:text-[#00d2b4]'
              }`}
            >
              <span
                className="relative inline-flex w-3.5 h-3.5 items-center justify-center flex-shrink-0"
                aria-hidden="true"
              >
                <CopyIcon
                  className={`w-3.5 h-3.5 ${
                    prefersReducedMotion
                      ? ''
                      : 'transition-[opacity,transform,filter] duration-200 ease-out'
                  } ${
                    copied
                      ? 'opacity-0 scale-75 blur-[4px]'
                      : 'opacity-100 scale-100 blur-0'
                  }`}
                />
                <CheckIcon
                  className={`w-3.5 h-3.5 text-[#00d2b4] absolute inset-0 ${
                    prefersReducedMotion
                      ? ''
                      : 'transition-[opacity,transform,filter] duration-200 ease-out'
                  } ${
                    copied
                      ? 'opacity-100 scale-100 blur-0'
                      : 'opacity-0 scale-75 blur-[4px]'
                  }`}
                />
                {copied && !prefersReducedMotion && (
                  <span
                    className="pointer-events-none absolute -inset-1 rounded-full border border-[#00d2b4]/80 animate-ping"
                    style={{
                      animationIterationCount: 1,
                      animationDuration: '500ms',
                      animationFillMode: 'forwards',
                    }}
                  />
                )}
              </span>
              <span>{copied ? 'Copied!' : 'Copy Direct Link'}</span>
            </button>
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#00d2b4]/10 border border-[#00d2b4]/35 text-[#00d2b4] font-bold text-xs hover:bg-[#00d2b4]/20 transition-colors"
              >
                <span>Live Demo</span>
                <ExternalLinkIcon className="w-3.5 h-3.5" />
              </a>
            )}
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#00d2b4] text-[#080c14] font-bold text-xs hover:bg-[#00bda2] transition-colors"
            >
              <GithubIcon className="w-4 h-4" />
              <span>Open on GitHub</span>
              <ExternalLinkIcon className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ProjectDetailsModal;
