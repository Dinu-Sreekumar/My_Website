import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { personalInfo } from '../data/index';
import { FileTextIcon } from './icons/index';
import { usePrefersReducedMotion } from './animations/usePrefersReducedMotion';

const RUBBER_BAND_RESISTANCE = 0.28;
const RUBBER_BAND_MAX_OVERSHOOT = 44;

const applyRubberBand = (value: number, min: number, max: number): number => {
  if (min > max) {
    return min;
  }
  if (value < min) {
    const overshoot = min - value;
    const damped =
      RUBBER_BAND_MAX_OVERSHOOT *
      (1 - Math.exp(-(overshoot * RUBBER_BAND_RESISTANCE) / RUBBER_BAND_MAX_OVERSHOOT));
    return min - damped;
  }
  if (value > max) {
    const overshoot = value - max;
    const damped =
      RUBBER_BAND_MAX_OVERSHOOT *
      (1 - Math.exp(-(overshoot * RUBBER_BAND_RESISTANCE) / RUBBER_BAND_MAX_OVERSHOOT));
    return max + damped;
  }
  return value;
};

interface HeaderProps {
  scrollToHome: () => void;
  scrollToAbout: () => void;
  scrollToExperience: () => void;
  scrollToProjects: () => void;
  scrollToSkills: () => void;
  scrollToCertifications: () => void;
  scrollToContact: () => void;
  openResumeModal: () => void;
  openCommandPalette: () => void;
}

const Header: React.FC<HeaderProps> = ({
  scrollToHome,
  scrollToAbout,
  scrollToExperience,
  scrollToProjects,
  scrollToSkills,
  scrollToCertifications,
  scrollToContact,
  openResumeModal,
  openCommandPalette,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('about');
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isNavMinimized, setIsNavMinimized] = useState(true);
  const prefersReducedMotion = usePrefersReducedMotion();

  const headerRef = useRef<HTMLElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const navListRef = useRef<HTMLDivElement | null>(null);
  const navItemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [activePill, setActivePill] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
    visible: boolean;
    ready: boolean;
  }>({ x: 0, y: 0, width: 0, height: 0, visible: false, ready: false });
  const renderedOffsetRef = useRef({ x: 0, y: 0 });
  const suppressClickRef = useRef(false);
  const dragRef = useRef<{
    pointerId: number | null;
    startX: number;
    startY: number;
    startOffsetX: number;
    startOffsetY: number;
    didDrag: boolean;
  }>({
    pointerId: null,
    startX: 0,
    startY: 0,
    startOffsetX: 0,
    startOffsetY: 0,
    didDrag: false,
  });

  const getOffsetBounds = (currentOffset: { x: number; y: number }) => {
    const nav = navRef.current;
    if (!nav) {
      return null;
    }

    const rect = nav.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return null;
    }

    const edgeMargin = 12;
    const headerBottom = headerRef.current?.getBoundingClientRect().bottom ?? 0;
    const minLeft = edgeMargin;
    const maxRight = window.innerWidth - edgeMargin;
    const minTop = Math.max(edgeMargin, headerBottom + edgeMargin);
    const maxBottom = window.innerHeight - edgeMargin;

    const baseLeft = rect.left - currentOffset.x;
    const baseRight = rect.right - currentOffset.x;
    const baseTop = rect.top - currentOffset.y;
    const baseBottom = rect.bottom - currentOffset.y;

    return {
      minX: minLeft - baseLeft,
      maxX: maxRight - baseRight,
      minY: minTop - baseTop,
      maxY: maxBottom - baseBottom,
    };
  };

  const clampOffset = (
    nextX: number,
    nextY: number,
    currentOffset: { x: number; y: number }
  ) => {
    const bounds = getOffsetBounds(currentOffset);
    if (!bounds) {
      return { x: nextX, y: nextY };
    }

    const clampedX =
      bounds.minX > bounds.maxX
        ? bounds.minX
        : Math.min(Math.max(nextX, bounds.minX), bounds.maxX);
    const clampedY =
      bounds.minY > bounds.maxY
        ? bounds.minY
        : Math.min(Math.max(nextY, bounds.minY), bounds.maxY);

    return { x: clampedX, y: clampedY };
  };

  useLayoutEffect(() => {
    renderedOffsetRef.current = offset;
  }, [offset]);

  useLayoutEffect(() => {
    setOffset((prev) => {
      const clamped = clampOffset(prev.x, prev.y, prev);
      if (clamped.x === prev.x && clamped.y === prev.y) {
        return prev;
      }
      return clamped;
    });
  }, [isNavMinimized]);

  useEffect(() => {
    if (!prefersReducedMotion) {
      return;
    }
    setOffset((prev) => {
      const clamped = clampOffset(prev.x, prev.y, renderedOffsetRef.current);
      if (clamped.x === prev.x && clamped.y === prev.y) {
        return prev;
      }
      return clamped;
    });
  }, [prefersReducedMotion]);

  useEffect(() => {
    const handleResize = () => {
      setOffset((prev) => {
        const clamped = clampOffset(prev.x, prev.y, renderedOffsetRef.current);
        if (clamped.x === prev.x && clamped.y === prev.y) {
          return prev;
        }
        return clamped;
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const measureActivePill = useCallback((resetReady = false) => {
    const activeButton = navItemRefs.current[activeSection];
    if (!activeButton) {
      setActivePill((prev) => (prev.visible ? { ...prev, visible: false, ready: false } : prev));
      return;
    }

    const x = activeButton.offsetLeft;
    const y = activeButton.offsetTop;
    const width = activeButton.offsetWidth;
    const height = activeButton.offsetHeight;

    setActivePill((prev) => {
      const nextReady = resetReady ? false : prev.ready;
      if (
        prev.visible &&
        prev.x === x &&
        prev.y === y &&
        prev.width === width &&
        prev.height === height &&
        prev.ready === nextReady
      ) {
        return prev;
      }
      return { x, y, width, height, visible: true, ready: nextReady };
    });
  }, [activeSection]);

  useLayoutEffect(() => {
    if (isNavMinimized) {
      setActivePill((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }

    measureActivePill();

    let rafInner: number | null = null;
    let rafOuter: number | null = null;
    if (!activePill.ready) {
      rafOuter = window.requestAnimationFrame(() => {
        rafInner = window.requestAnimationFrame(() => {
          setActivePill((prev) => (prev.ready ? prev : { ...prev, ready: true }));
        });
      });
    }

    const container = navListRef.current;
    const activeButton = navItemRefs.current[activeSection];
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && container) {
      observer = new ResizeObserver(() => measureActivePill());
      observer.observe(container);
      if (activeButton) {
        observer.observe(activeButton);
      }
    }

    return () => {
      if (rafOuter !== null) {
        window.cancelAnimationFrame(rafOuter);
      }
      if (rafInner !== null) {
        window.cancelAnimationFrame(rafInner);
      }
      observer?.disconnect();
    };
  }, [activeSection, isNavMinimized, measureActivePill, activePill.ready]);

  const navItems = [
    { label: 'Home', id: 'about', action: scrollToHome },
    { label: 'About', id: 'about-details', action: scrollToAbout },
    { label: 'Experience', id: 'experience', action: scrollToExperience },
    { label: 'Projects', id: 'projects', action: scrollToProjects },
    { label: 'Skills', id: 'skills', action: scrollToSkills },
    { label: 'Certifications', id: 'certifications', action: scrollToCertifications },
    { label: 'Contact', id: 'contact', action: scrollToContact },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

      const sectionIds = [
        'about',
        'about-details',
        'experience',
        'projects',
        'skills',
        'certifications',
        'contact',
      ];
      const scrollPos = window.scrollY + window.innerHeight / 3;

      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const id = sectionIds[i];
        const el = document.getElementById(id);
        if (el) {
          const top = el.offsetTop;
          if (scrollPos >= top) {
            setActiveSection(id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleMobileNav = (action: () => void) => {
    action();
    setMobileMenuOpen(false);
  };

  const handleNavPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) {
      return;
    }

    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startOffsetX: offset.x,
      startOffsetY: offset.y,
      didDrag: false,
    };
  };

  const handleNavPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (drag.pointerId !== e.pointerId) {
      return;
    }

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    if (!drag.didDrag) {
      if (Math.hypot(dx, dy) <= 4) {
        return;
      }
      drag.didDrag = true;
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
      }
    }

    const rawX = drag.startOffsetX + dx;
    const rawY = drag.startOffsetY + dy;

    if (prefersReducedMotion) {
      setOffset(clampOffset(rawX, rawY, renderedOffsetRef.current));
      return;
    }

    const bounds = getOffsetBounds(renderedOffsetRef.current);
    if (!bounds) {
      setOffset({ x: rawX, y: rawY });
      return;
    }

    setOffset({
      x: applyRubberBand(rawX, bounds.minX, bounds.maxX),
      y: applyRubberBand(rawY, bounds.minY, bounds.maxY),
    });
  };

  const finishDrag = (e: React.PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (drag.pointerId !== e.pointerId) {
      return;
    }

    const wasDragging = drag.didDrag;
    dragRef.current.pointerId = null;
    dragRef.current.didDrag = false;

    if (wasDragging) {
      suppressClickRef.current = true;
      setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
      setIsDragging(false);
      setOffset((prev) => {
        const clamped = clampOffset(prev.x, prev.y, renderedOffsetRef.current);
        if (clamped.x === prev.x && clamped.y === prev.y) {
          return prev;
        }
        return clamped;
      });
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
      }
    }
  };

  const handleNavClickCapture = (e: React.MouseEvent<HTMLElement>) => {
    if (suppressClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressClickRef.current = false;
    }
  };

  const handleResetNavPosition = () => {
    setIsDragging(false);
    setOffset({ x: 0, y: 0 });
  };

  return (
    <>
      {/* Top Header Bar */}
      <header
        ref={headerRef}
        className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
          isScrolled
            ? 'bg-[#0d1320] border-b border-slate-800 py-3'
            : 'bg-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <button
              onClick={scrollToHome}
              className="flex items-center gap-3 group text-left flex-shrink-0"
              aria-label="Scroll to home"
            >
              <div className="w-10 h-10 rounded-lg border border-[#00d2b4]/70 bg-[#080c14] flex items-center justify-center transition-colors duration-200 group-hover:border-[#00d2b4]">
                <span className="font-sans font-black text-sm tracking-tight text-[#00d2b4] select-none">
                  DS
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-base tracking-tight text-white group-hover:text-[#00d2b4] transition-colors">
                  {personalInfo.name}
                </span>
                <span className="text-[11px] font-mono text-slate-400 -mt-0.5">
                  Systems & AI
                </span>
              </div>
            </button>

            {/* Right Header Action Buttons & Mobile Menu */}
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-3">
                <button
                  type="button"
                  onClick={openCommandPalette}
                  aria-label="Open command palette"
                  className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-700/80 hover:border-[#00d2b4]/60 bg-slate-900/50 text-xs font-mono text-slate-300 hover:text-[#00d2b4] transition-colors duration-200"
                >
                  <span className="text-[#00d2b4] font-bold">&gt;_</span>
                  <kbd className="px-1.5 py-0.5 rounded bg-slate-800/90 border border-slate-700/80 text-[10px] text-slate-400">
                    Ctrl K
                  </kbd>
                </button>

                <button
                  onClick={openResumeModal}
                  className="inline-flex items-center gap-2 whitespace-nowrap px-3.5 py-1.5 rounded-lg border border-slate-700/80 hover:border-[#00d2b4]/60 bg-slate-900/40 text-xs font-semibold text-slate-200 hover:text-[#00d2b4] transition-colors duration-200"
                >
                  <FileTextIcon className="w-4 h-4 text-[#00d2b4]" />
                  <span>Resume</span>
                </button>

                <button
                  onClick={scrollToContact}
                  className="inline-flex items-center gap-2 whitespace-nowrap px-4 py-1.5 rounded-lg bg-[#00d2b4] hover:bg-[#00bda2] text-xs font-bold text-[#080c14] transition-colors duration-200"
                >
                  Get in Touch
                </button>
              </div>

              {/* Mobile Menu Button */}
              <div className="flex items-center gap-2 lg:hidden">
                <button
                  onClick={openResumeModal}
                  className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg border border-slate-800 text-slate-300 hover:text-[#00d2b4] transition-colors"
                  aria-label="View Resume"
                >
                  <FileTextIcon className="w-4 h-4 text-[#00d2b4]" />
                </button>

                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors"
                  aria-label="Toggle navigation menu"
                  aria-expanded={mobileMenuOpen}
                >
                  <span className="relative w-6 h-6 block" aria-hidden="true">
                    <svg
                      className={`w-6 h-6 absolute inset-0 ${
                        prefersReducedMotion
                          ? ''
                          : 'transition-[opacity,transform,filter] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]'
                      } ${
                        mobileMenuOpen
                          ? prefersReducedMotion
                            ? 'opacity-0'
                            : 'opacity-0 scale-75 blur-[4px]'
                          : prefersReducedMotion
                          ? 'opacity-100'
                          : 'opacity-100 scale-100 blur-0'
                      }`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                    <svg
                      className={`w-6 h-6 absolute inset-0 ${
                        prefersReducedMotion
                          ? ''
                          : 'transition-[opacity,transform,filter] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]'
                      } ${
                        mobileMenuOpen
                          ? prefersReducedMotion
                            ? 'opacity-100'
                            : 'opacity-100 scale-100 blur-0'
                          : prefersReducedMotion
                          ? 'opacity-0'
                          : 'opacity-0 scale-75 blur-[4px]'
                      }`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Dropdown Menu */}
          <div
            aria-hidden={!mobileMenuOpen}
            className={`lg:hidden absolute left-4 right-4 sm:left-6 sm:right-6 top-full mt-3 p-4 bg-[#0d1320]/95 backdrop-blur-md border border-slate-800 rounded-lg shadow-lg origin-top-right ${
              prefersReducedMotion
                ? ''
                : 'transition-[opacity,transform,visibility] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]'
            } ${
              mobileMenuOpen
                ? prefersReducedMotion
                  ? 'opacity-100 visible pointer-events-auto'
                  : 'opacity-100 scale-100 translate-y-0 visible pointer-events-auto'
                : prefersReducedMotion
                ? 'opacity-0 invisible pointer-events-none'
                : 'opacity-0 scale-95 -translate-y-1 invisible pointer-events-none'
            }`}
          >
            <div className="flex flex-col space-y-2">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  onClick={() => handleMobileNav(item.action)}
                  className="min-h-[40px] px-4 py-2.5 text-sm font-semibold text-left text-slate-200 hover:text-[#00d2b4] hover:bg-slate-800/60 rounded-md transition-colors"
                >
                  {item.label}
                </button>
              ))}
              <div className="pt-3 border-t border-slate-800 flex flex-col gap-2">
                <button
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  onClick={() => {
                    openResumeModal();
                    setMobileMenuOpen(false);
                  }}
                  className="min-h-[40px] w-full flex items-center justify-center gap-2 py-2.5 rounded-lg border border-slate-700 bg-slate-800/60 text-xs font-bold text-white hover:text-[#00d2b4] transition-colors"
                >
                  <FileTextIcon className="w-4 h-4 text-[#00d2b4]" />
                  View Complete Resume
                </button>
                <button
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  onClick={() => handleMobileNav(scrollToContact)}
                  className="min-h-[40px] w-full py-2.5 rounded-lg bg-[#00d2b4] hover:bg-[#00bda2] text-xs font-bold text-[#080c14] transition-colors"
                >
                  Contact Dinu
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Floating Right Side Navigation Pill (Vertically Centered on Right Edge) */}
      <nav
        ref={navRef}
        aria-label="Desktop Side Navigation"
        onPointerDown={handleNavPointerDown}
        onPointerMove={handleNavPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onClickCapture={handleNavClickCapture}
        style={{
          transform: `translate3d(${offset.x}px, calc(-50% + ${offset.y}px), 0)`,
          transition:
            isDragging || prefersReducedMotion
              ? 'none'
              : 'transform 360ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={`fixed right-3 xl:right-6 top-1/2 z-40 hidden lg:block select-none touch-none ${
          isDragging ? 'cursor-grabbing' : ''
        }`}
      >
        {/* Minimized compact shell (provides tight bounds for clamping when minimized) */}
        <div
          aria-hidden="true"
          className={`liquid-glass border rounded-lg w-[52px] h-[52px] ${
            prefersReducedMotion
              ? ''
              : 'transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]'
          } ${
            isNavMinimized
              ? 'relative opacity-100 scale-100'
              : prefersReducedMotion
              ? 'absolute right-0 top-0 opacity-0 pointer-events-none'
              : 'absolute right-0 top-0 opacity-0 scale-90 pointer-events-none'
          }`}
        />

        {/* Expanded pill panel (scales from right edge anchor) */}
        <div
          aria-hidden={isNavMinimized}
          className={`liquid-glass border rounded-lg p-1.5 flex flex-col gap-1 min-w-[176px] origin-right ${
            prefersReducedMotion
              ? ''
              : 'transition-[opacity,transform,visibility] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]'
          } ${
            isNavMinimized
              ? prefersReducedMotion
                ? 'absolute right-0 top-0 opacity-0 pointer-events-none invisible'
                : 'absolute right-0 top-0 opacity-0 scale-90 pointer-events-none invisible'
              : 'relative opacity-100 scale-100 visible pointer-events-auto'
          }`}
        >
          <div
            onDoubleClick={handleResetNavPosition}
            title="Drag to move · Double-click to reset"
            className="min-h-[40px] pl-2 pr-[44px] text-[10px] font-mono uppercase tracking-wider text-slate-400 hover:text-slate-200 font-bold border-b border-slate-800/80 mb-0.5 flex items-center justify-between gap-1 w-full cursor-grab active:cursor-grabbing rounded-t-md hover:bg-white/[0.04] transition-colors"
          >
            <span className="flex items-center gap-1.5">
              <span className="grid grid-cols-2 gap-[2px] opacity-60" aria-hidden="true">
                <span className="w-[2px] h-[2px] rounded-full bg-current" />
                <span className="w-[2px] h-[2px] rounded-full bg-current" />
                <span className="w-[2px] h-[2px] rounded-full bg-current" />
                <span className="w-[2px] h-[2px] rounded-full bg-current" />
                <span className="w-[2px] h-[2px] rounded-full bg-current" />
                <span className="w-[2px] h-[2px] rounded-full bg-current" />
              </span>
              <span>NAV</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#00d2b4]" aria-hidden="true" />
            </span>

            {(offset.x !== 0 || offset.y !== 0) && (
              <button
                type="button"
                tabIndex={isNavMinimized ? -1 : 0}
                title="Reset nav position"
                aria-label="Reset navigation pill position"
                onPointerDown={(e) => e.stopPropagation()}
                onDoubleClick={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  handleResetNavPosition();
                }}
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-md text-slate-400 hover:text-[#00d2b4] hover:bg-[#00d2b4]/10 transition-colors cursor-pointer"
              >
                <svg
                  className="w-3.5 h-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.25}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
              </button>
            )}
          </div>

          <div ref={navListRef} className="relative flex flex-col gap-1">
            <div
              aria-hidden="true"
              style={{
                width: `${activePill.width}px`,
                height: `${activePill.height}px`,
                transform: `translate3d(${activePill.x}px, ${activePill.y}px, 0)`,
              }}
              className={`pointer-events-none absolute top-0 left-0 z-0 rounded-md bg-[#00d2b4]/15 border border-[#00d2b4]/30 ${
                activePill.visible ? 'opacity-100' : 'opacity-0'
              } ${
                activePill.ready && !prefersReducedMotion
                  ? 'transition-[transform,opacity] duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
                  : ''
              }`}
            />
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.label}
                  ref={(el) => {
                    navItemRefs.current[item.id] = el;
                  }}
                  tabIndex={isNavMinimized ? -1 : 0}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={item.action}
                  className={`relative z-10 min-w-[40px] min-h-[40px] px-3 py-2 rounded-md text-xs font-semibold transition-colors duration-200 flex items-center justify-between gap-3 text-left group ${
                    isActive
                      ? 'text-[#00d2b4] font-bold'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                  }`}
                >
                  <span className="tracking-tight">{item.label}</span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full transition-colors duration-200 flex-shrink-0 ${
                      isActive
                        ? 'bg-[#00d2b4]'
                        : 'bg-slate-600 group-hover:bg-[#00d2b4]'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Persistent toggle control: crossfades DS emblem <-> minimize icon with blur */}
        <button
          type="button"
          onPointerDown={(e) => {
            if (!isNavMinimized) {
              e.stopPropagation();
            }
          }}
          onDoubleClick={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            setIsNavMinimized((prev) => !prev);
          }}
          aria-expanded={!isNavMinimized}
          aria-label={isNavMinimized ? 'Expand navigation pill' : 'Minimize navigation pill'}
          title={
            isNavMinimized
              ? 'Click to expand navigation · Drag to move'
              : 'Minimize to DS icon'
          }
          className={`absolute top-1.5 right-1.5 z-20 w-10 h-10 min-w-[40px] min-h-[40px] rounded-lg group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00d2b4]/60 ${
            isNavMinimized
              ? isDragging
                ? 'cursor-grabbing'
                : 'cursor-grab'
              : 'cursor-pointer'
          }`}
        >
          <span className="relative w-full h-full flex items-center justify-center">
            {/* Minimized DS icon */}
            <span
              aria-hidden={!isNavMinimized}
              className={`absolute inset-0 rounded-lg border border-[#00d2b4]/70 bg-[#080c14] flex items-center justify-center group-hover:border-[#00d2b4] ${
                prefersReducedMotion
                  ? ''
                  : 'transition-[opacity,transform,filter,border-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]'
              } ${
                isNavMinimized
                  ? prefersReducedMotion
                    ? 'opacity-100'
                    : 'opacity-100 scale-100 blur-0'
                  : prefersReducedMotion
                  ? 'opacity-0'
                  : 'opacity-0 scale-75 blur-[4px]'
              }`}
            >
              <span className="font-sans font-black text-sm tracking-tight text-[#00d2b4] select-none">
                DS
              </span>
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#00d2b4] border-2 border-[#080c14]"
              />
            </span>

            {/* Expanded minimize icon */}
            <span
              aria-hidden={isNavMinimized}
              className={`absolute inset-0 rounded-md flex items-center justify-center text-slate-400 group-hover:text-[#00d2b4] group-hover:bg-[#00d2b4]/10 ${
                prefersReducedMotion
                  ? ''
                  : 'transition-[opacity,transform,filter,color,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]'
              } ${
                isNavMinimized
                  ? prefersReducedMotion
                    ? 'opacity-0'
                    : 'opacity-0 scale-75 blur-[4px]'
                  : prefersReducedMotion
                  ? 'opacity-100'
                  : 'opacity-100 scale-100 blur-0'
              }`}
            >
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.25}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
              </svg>
            </span>
          </span>
        </button>
      </nav>
    </>
  );
};

export default Header;
