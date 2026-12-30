import React, { forwardRef, useCallback, useLayoutEffect, useRef, useState } from 'react';
import { certificationsData } from '../data/index';
import type { Certification } from '../types/index';
import { AwardIcon, ArrowUpRightIcon } from './icons/index';
import CertificateModal from './CertificateModal';
import { MaskedHeading } from './animations/index';
import { usePrefersReducedMotion } from './animations/usePrefersReducedMotion';

const CertificationsSection = forwardRef<HTMLDivElement>((_, ref) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedCert, setSelectedCert] = useState<Certification | null>(null);
  const [pillStyle, setPillStyle] = useState({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    visible: false,
    ready: false,
  });

  const tabsContainerRef = useRef<HTMLDivElement | null>(null);
  const tabButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const categories = ['All', 'Generative AI & Data Science', 'Cloud & DevOps', 'Development', 'Productivity & Security'];

  const measureActivePill = useCallback(() => {
    const activeButton = tabButtonRefs.current[selectedCategory];
    if (!activeButton) {
      return;
    }
    setPillStyle((prev) => {
      const x = activeButton.offsetLeft;
      const y = activeButton.offsetTop;
      const width = activeButton.offsetWidth;
      const height = activeButton.offsetHeight;
      if (
        prev.x === x &&
        prev.y === y &&
        prev.width === width &&
        prev.height === height &&
        prev.visible
      ) {
        return prev;
      }
      return { x, y, width, height, visible: true, ready: prev.ready };
    });
  }, [selectedCategory]);

  useLayoutEffect(() => {
    measureActivePill();

    let rafId: number | null = null;
    if (!pillStyle.ready) {
      rafId = window.requestAnimationFrame(() => {
        setPillStyle((prev) => (prev.ready ? prev : { ...prev, ready: true }));
      });
    }

    const container = tabsContainerRef.current;
    const activeButton = tabButtonRefs.current[selectedCategory];
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && container) {
      observer = new ResizeObserver(() => measureActivePill());
      observer.observe(container);
      if (activeButton) {
        observer.observe(activeButton);
      }
    }

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      observer?.disconnect();
    };
  }, [selectedCategory, measureActivePill, pillStyle.ready]);

  const filteredCerts = selectedCategory === 'All'
    ? certificationsData
    : certificationsData.filter((c) => c.category === selectedCategory);

  return (
    <section ref={ref} id="certifications" className="py-20 px-4 sm:px-6 lg:px-8 border-t border-slate-800/80 bg-[#060910]">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-[#00d2b4]">
            <AwardIcon className="w-3.5 h-3.5" />
            <span>CREDENTIALS & ACCREDITATIONS</span>
          </div>
          <MaskedHeading
            variant="mask-rise"
            className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight"
            segments={[
              { text: 'Verified' },
              { text: 'Certifications & Honors', highlight: true },
            ]}
          />
          <p className="text-slate-400 text-base sm:text-lg">
            Proctored exams, industry credentials, and distinctions across Generative AI, Cloud Infrastructure, and Machine Learning. Click any credential to preview certificate.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div
          ref={tabsContainerRef}
          className="relative flex flex-wrap items-center justify-center gap-2 mb-10"
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-0 left-0 z-0 rounded-lg bg-[#00d2b4] ${
              pillStyle.ready && !prefersReducedMotion
                ? 'transition-[transform,opacity] duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
                : ''
            }`}
            style={{
              width: `${pillStyle.width}px`,
              height: `${pillStyle.height}px`,
              opacity: pillStyle.visible ? 1 : 0,
              transform: `translate3d(${pillStyle.x}px, ${pillStyle.y}px, 0)`,
            }}
          />
          {categories.map((cat) => (
            <button
              key={cat}
              ref={(el) => {
                tabButtonRefs.current[cat] = el;
              }}
              onClick={() => setSelectedCategory(cat)}
              aria-pressed={selectedCategory === cat}
              className={`relative z-10 whitespace-nowrap px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-200 border ${
                selectedCategory === cat
                  ? 'border-transparent text-[#080c14] font-bold'
                  : 'bg-[#0d1320]/45 text-slate-300 hover:text-white hover:bg-slate-800/70 border-slate-800/90'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Certifications Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCerts.map((cert) => {
            const hasPreview = Boolean(cert.fileUrl);
            return (
              <div
                key={cert.id}
                onClick={() => hasPreview && setSelectedCert(cert)}
                onKeyDown={(e) => {
                  if (hasPreview && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    setSelectedCert(cert);
                  }
                }}
                role={hasPreview ? "button" : undefined}
                tabIndex={hasPreview ? 0 : undefined}
                className={`glass-card p-6 rounded-lg flex flex-col justify-between text-left ${
                  hasPreview
                    ? `interactive-card cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00d2b4]/60 group${
                        cert.highlight ? ' hover:border-[#00d2b4]/70' : ''
                      }`
                    : ''
                } ${cert.highlight ? 'border-[#00d2b4]/40' : ''}`}
                aria-label={hasPreview ? `Preview certificate: ${cert.title}` : cert.title}
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 bg-[#080c14] border border-slate-800 px-2 py-0.5 rounded-md">
                      {cert.category}
                    </span>
                    {cert.highlight && (
                      <span className="text-[10px] font-mono font-bold text-[#00d2b4] bg-[#00d2b4]/10 px-2 py-0.5 rounded-md border border-[#00d2b4]/30">
                        Distinction
                      </span>
                    )}
                  </div>

                  <h3
                    className={`text-base font-bold text-white mb-1 leading-snug ${
                      hasPreview ? 'group-hover:text-[#00d2b4] transition-colors' : ''
                    }`}
                  >
                    {cert.title}
                  </h3>
                  <p className="text-xs font-semibold text-slate-300 mb-3">
                    {cert.issuer}
                  </p>

                  {cert.scoreOrDistinction && (
                    <div className="p-2.5 rounded-md bg-[#080c14]/80 border border-slate-800 text-xs text-slate-300 mb-3 flex items-start gap-2">
                      <span className="text-[#00d2b4] font-mono leading-snug flex-shrink-0" aria-hidden="true">›</span>
                      <span className="font-medium text-slate-200">{cert.scoreOrDistinction}</span>
                    </div>
                  )}
                </div>

                <div>
                  {cert.skills && cert.skills.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap gap-1.5">
                      {cert.skills.map((s) => (
                        <span
                          key={s}
                          className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-800/60 text-slate-300 border border-slate-700/50"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}

                  {hasPreview && (
                    <div className="mt-4 pt-2.5 border-t border-slate-800/60 flex items-center justify-between text-xs font-mono text-[#00d2b4] group-hover:text-[#00bda2] transition-colors">
                      <span className="flex items-center gap-1.5">
                        <AwardIcon className="w-3.5 h-3.5" />
                        <span>View Credential Preview</span>
                      </span>
                      <ArrowUpRightIcon className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* Certificate Preview Modal */}
      <CertificateModal
        isOpen={selectedCert !== null}
        onClose={() => setSelectedCert(null)}
        certification={selectedCert}
      />
    </section>
  );
});

CertificationsSection.displayName = "CertificationsSection";

export default CertificationsSection;

