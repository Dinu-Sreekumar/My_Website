import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CloseIcon } from './icons/index';
import { usePrefersReducedMotion } from './animations/usePrefersReducedMotion';

interface ImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl?: string;
  videoUrl?: string;
  title?: string;
}

const ImageModal: React.FC<ImageModalProps> = ({ isOpen, onClose, imageUrl, videoUrl, title }) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const modalRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [isMediaLoading, setIsMediaLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || (!imageUrl && !videoUrl)) {
      setIsMediaLoading(false);
      return;
    }
    setIsMediaLoading(!videoUrl && imgRef.current?.complete ? false : true);
  }, [isOpen, imageUrl, videoUrl]);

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

  if (!isOpen || typeof document === 'undefined') return null;

  const fadeTransitionClass = prefersReducedMotion ? '' : 'transition-opacity duration-200';
  const skeletonPulseClass = prefersReducedMotion ? '' : 'animate-pulse';

  return createPortal(
    <div
      ref={modalRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="image-modal-title"
    >
      <div
        className="relative max-w-5xl w-full max-h-[90vh] bg-[#0d1320] border border-slate-700/80 rounded-lg overflow-hidden shadow-xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#080c14]">
          <div className="flex items-center gap-2 pr-4 truncate">
            {videoUrl && (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase tracking-wider bg-[#00d2b4]/10 text-[#00d2b4] border border-[#00d2b4]/30">
                Video Demo
              </span>
            )}
            <h3 id="image-modal-title" className="text-base font-bold text-white truncate">
              {title || (videoUrl ? "Project Video Demo" : "Project Screenshot Preview")}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close modal"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Media Body */}
        <div className="p-4 sm:p-6 flex items-center justify-center bg-[#05070d] overflow-auto max-h-[75vh]">
          {videoUrl ? (
            <div className="relative flex items-center justify-center w-full min-h-[220px]">
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 m-auto w-full max-h-[70vh] aspect-video rounded-lg overflow-hidden border border-slate-800 bg-[#0d1320] p-4 flex flex-col justify-between ${fadeTransitionClass} ${
                  isMediaLoading ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <div className={`w-full h-full rounded-md bg-slate-800/70 ${skeletonPulseClass}`} />
              </div>
              <video
                src={videoUrl}
                preload="metadata"
                controls
                autoPlay
                playsInline
                onLoadedData={() => setIsMediaLoading(false)}
                onError={() => setIsMediaLoading(false)}
                className={`relative z-10 max-h-[70vh] w-full max-w-full rounded-lg border border-slate-800 bg-[#05070d] ${fadeTransitionClass} ${
                  isMediaLoading ? 'opacity-0' : 'opacity-100'
                }`}
              >
                Your browser does not support the video tag.
              </video>
            </div>
          ) : imageUrl ? (
            <div className="relative flex items-center justify-center w-full min-h-[220px]">
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 m-auto w-full max-w-4xl max-h-[70vh] aspect-video rounded-lg overflow-hidden border border-slate-800 bg-[#0d1320] p-4 ${fadeTransitionClass} ${
                  isMediaLoading ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <div className={`w-full h-full rounded-md bg-slate-800/70 ${skeletonPulseClass}`} />
              </div>
              <img
                ref={imgRef}
                src={imageUrl}
                alt={title || "Project screenshot"}
                onLoad={() => setIsMediaLoading(false)}
                onError={() => setIsMediaLoading(false)}
                className={`relative z-10 max-h-[70vh] w-auto max-w-full object-contain rounded-lg border border-slate-800 ${fadeTransitionClass} ${
                  isMediaLoading ? 'opacity-0' : 'opacity-100'
                }`}
              />
            </div>
          ) : null}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ImageModal;
