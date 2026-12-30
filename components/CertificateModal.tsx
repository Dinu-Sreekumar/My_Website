import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Certification } from '../types/index';
import { CloseIcon, ExternalLinkIcon, AwardIcon } from './icons/index';
import { usePrefersReducedMotion } from './animations/usePrefersReducedMotion';

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  certification: Certification | null;
}

const CertificateModal: React.FC<CertificateModalProps> = ({ isOpen, onClose, certification }) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const modalRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [isMediaLoading, setIsMediaLoading] = useState(false);

  const isPdf = Boolean(certification && (certification.fileType === 'pdf' || certification.fileUrl?.endsWith('.pdf')));

  useEffect(() => {
    if (!isOpen || !certification?.fileUrl) {
      setIsMediaLoading(false);
      return;
    }
    setIsMediaLoading(!isPdf && imgRef.current?.complete ? false : true);
  }, [isOpen, certification?.id, certification?.fileUrl, isPdf]);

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

  if (!isOpen || !certification || typeof document === 'undefined') return null;

  const fileUrl = certification.fileUrl;
  const fadeTransitionClass = prefersReducedMotion ? '' : 'transition-opacity duration-200';
  const skeletonPulseClass = prefersReducedMotion ? '' : 'animate-pulse';

  return createPortal(
    <div
      ref={modalRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-modal-title"
    >
      <div
        className="relative max-w-5xl w-full max-h-[92vh] bg-[#0d1320] border border-slate-700/80 rounded-lg overflow-hidden shadow-xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-800 bg-[#080c14]">
          <div className="flex-1 min-w-[200px] pr-2">
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-wider text-[#00d2b4] bg-[#00d2b4]/10 px-2 py-0.5 rounded-md border border-[#00d2b4]/20">
                <AwardIcon className="w-3 h-3" />
                {certification.issuer}
              </span>
              <span className="text-[10px] font-mono text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded-md">
                {certification.category}
              </span>
              {certification.highlight && (
                <span className="text-[10px] font-mono font-bold text-[#00d2b4] bg-[#00d2b4]/10 px-2 py-0.5 rounded-md border border-[#00d2b4]/30">
                  Distinction
                </span>
              )}
            </div>
            <h3 id="cert-modal-title" className="text-base sm:text-lg font-bold text-white truncate">
              {certification.title}
            </h3>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            {fileUrl && (
              <>
                <a
                  href={fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 hover:border-[#00d2b4]/40 transition-colors"
                  title="Open credential in new tab"
                >
                  <ExternalLinkIcon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Open in Tab</span>
                </a>
                <a
                  href={fileUrl}
                  download
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[#00d2b4]/10 hover:bg-[#00d2b4]/20 text-[#00d2b4] border border-[#00d2b4]/30 transition-colors"
                  title="Download credential file"
                >
                  <span className="hidden sm:inline">Download</span>
                  <span className="sm:hidden">Save</span>
                </a>
              </>
            )}

            <button
              onClick={onClose}
              className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Close certificate preview"
            >
              <CloseIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Certificate Preview Body */}
        <div className="p-3 sm:p-5 flex-1 bg-[#05070d] overflow-y-auto min-h-[300px] flex flex-col items-center justify-center">
          {fileUrl ? (
            isPdf ? (
              <div className="w-full flex flex-col items-center">
                <div className="relative w-full">
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 rounded-md overflow-hidden border border-slate-800 bg-[#0d1320] p-5 sm:p-8 flex flex-col justify-between gap-6 ${fadeTransitionClass} ${
                      isMediaLoading ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    <div className={`space-y-3 ${skeletonPulseClass}`}>
                      <div className="h-5 w-1/3 rounded bg-slate-800/70" />
                      <div className="h-3 w-2/3 rounded bg-slate-800/70" />
                    </div>
                    <div className={`flex-1 w-full rounded bg-slate-800/70 ${skeletonPulseClass}`} />
                    <div className={`flex items-center justify-between gap-4 ${skeletonPulseClass}`}>
                      <div className="h-3 w-1/4 rounded bg-slate-800/70" />
                      <div className="h-3 w-1/5 rounded bg-slate-800/70" />
                    </div>
                  </div>
                  <iframe
                    src={`${fileUrl}#toolbar=1&view=FitH`}
                    title={certification.title}
                    onLoad={() => setIsMediaLoading(false)}
                    onError={() => setIsMediaLoading(false)}
                    className={`w-full h-[65vh] sm:h-[72vh] rounded-md border border-slate-800 bg-slate-900 ${fadeTransitionClass} ${
                      isMediaLoading ? 'opacity-0' : 'opacity-100'
                    }`}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-400 text-center">
                  Displaying PDF credential preview. If your device does not support embedded PDF viewing,{' '}
                  <a
                    href={fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#00d2b4] hover:underline font-semibold"
                  >
                    click here to open directly
                  </a>
                  .
                </p>
              </div>
            ) : (
              <div className="relative flex items-center justify-center w-full min-h-[260px] sm:min-h-[380px]">
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 m-auto w-full max-w-3xl aspect-[4/3] max-h-[68vh] rounded-md overflow-hidden border border-slate-800 bg-[#0d1320] p-4 sm:p-6 flex flex-col justify-between gap-4 ${fadeTransitionClass} ${
                    isMediaLoading ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <div className={`flex items-center justify-between gap-4 ${skeletonPulseClass}`}>
                    <div className="h-4 w-1/4 rounded bg-slate-800/70" />
                    <div className="h-6 w-10 rounded bg-slate-800/70" />
                  </div>
                  <div className={`flex-1 w-full rounded bg-slate-800/70 ${skeletonPulseClass}`} />
                  <div className={`h-3 w-1/2 mx-auto rounded bg-slate-800/70 ${skeletonPulseClass}`} />
                </div>
                <img
                  ref={imgRef}
                  src={fileUrl}
                  alt={certification.title}
                  onLoad={() => setIsMediaLoading(false)}
                  onError={() => setIsMediaLoading(false)}
                  className={`relative z-10 max-h-[68vh] w-auto max-w-full object-contain rounded-md border border-slate-800 ${fadeTransitionClass} ${
                    isMediaLoading ? 'opacity-0' : 'opacity-100'
                  }`}
                />
              </div>
            )
          ) : (
            <div className="text-center py-16 text-slate-400">
              <AwardIcon className="w-12 h-12 mx-auto mb-3 text-slate-600" />
              <p className="text-sm">Certificate file preview is not available for this record.</p>
            </div>
          )}
        </div>

        {/* Modal Footer with Certificate Context */}
        <div className="px-5 py-3 border-t border-slate-800 bg-[#080c14] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          {certification.scoreOrDistinction ? (
            <div className="flex items-center gap-2">
              <span className="text-[#00d2b4] font-mono flex-shrink-0" aria-hidden="true">›</span>
              <span className="text-slate-200 font-medium">{certification.scoreOrDistinction}</span>
            </div>
          ) : (
            <span className="text-slate-400">Official verified credential</span>
          )}

          {certification.skills && certification.skills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 items-center">
              <span className="text-[10px] text-slate-400 font-mono">Skills:</span>
              {certification.skills.map((skill) => (
                <span
                  key={skill}
                  className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-800/80 text-slate-300 border border-slate-700/60"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default CertificateModal;
