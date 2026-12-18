import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { personalInfo } from '../data/index';
import { FileTextIcon } from './icons/index';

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
  const [isNavMinimized, setIsNavMinimized] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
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

  const clampOffset = (
    nextX: number,
    nextY: number,
    currentOffset: { x: number; y: number }
  ) => {
    const nav = navRef.current;
    if (!nav) {
      return { x: nextX, y: nextY };
    }

    const rect = nav.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return { x: nextX, y: nextY };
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

    const minX = minLeft - baseLeft;
    const maxX = maxRight - baseRight;
    const minY = minTop - baseTop;
    const maxY = maxBottom - baseBottom;

    const clampedX =
      minX > maxX ? minX : Math.min(Math.max(nextX, minX), maxX);
    const clampedY =
      minY > maxY ? minY : Math.min(Math.max(nextY, minY), maxY);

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

    const clamped = clampOffset(
      drag.startOffsetX + dx,
      drag.startOffsetY + dy,
      renderedOffsetRef.current
    );
    setOffset(clamped);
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
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? 'liquid-glass border-t-0 border-x-0 border-b py-3'
            : 'bg-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <button
              onClick={scrollToHome}
              className="flex items-center gap-3 group text-left transition-transform hover:scale-105 flex-shrink-0"
              aria-label="Scroll to home"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#00d2b4] via-[#0ea5e9] to-[#6366f1] p-[2px] transition-all duration-300 group-hover:shadow-[0_0_20px_rgba(0,210,180,0.5)]">
                <div className="w-full h-full bg-[#080c14] rounded-[10px] flex items-center justify-center">
                  <span className="font-sans font-black text-sm tracking-tight text-[#00d2b4] select-none">
                    DS
                  </span>
                </div>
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
                  className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-700/80 hover:border-[#00d2b4]/60 bg-slate-900/50 text-xs font-mono text-slate-300 hover:text-[#00d2b4] transition-all duration-200"
                >
                  <span className="text-[#00d2b4] font-bold">&gt;_</span>
                  <kbd className="px-1.5 py-0.5 rounded bg-slate-800/90 border border-slate-700/80 text-[10px] text-slate-400">
                    Ctrl K
                  </kbd>
                </button>

                <button
                  onClick={openResumeModal}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-slate-700/80 hover:border-[#00d2b4]/60 bg-slate-900/40 text-xs font-semibold text-slate-200 hover:text-[#00d2b4] transition-all duration-200"
                >
                  <FileTextIcon className="w-4 h-4 text-[#00d2b4]" />
                  <span>Resume</span>
                </button>

                <button
                  onClick={scrollToContact}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-lg bg-gradient-to-r from-[#00d2b4] to-[#0ea5e9] text-xs font-bold text-[#080c14] hover:shadow-[0_0_20px_rgba(0,210,180,0.4)] hover:opacity-95 transition-all duration-200"
                >
                  Get in Touch
                </button>
              </div>

              {/* Mobile Menu Button */}
              <div className="flex items-center gap-2 lg:hidden">
                <button
                  onClick={openResumeModal}
                  className="p-2 rounded-lg border border-slate-800 text-slate-300 hover:text-[#00d2b4]"
                  aria-label="View Resume"
                >
                  <FileTextIcon className="w-4 h-4 text-[#00d2b4]" />
                </button>

                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors"
                  aria-label="Toggle navigation menu"
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    {mobileMenuOpen ? (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    ) : (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    )}
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Dropdown Menu */}
          {mobileMenuOpen && (
            <div className="lg:hidden mt-3 p-4 bg-[#0f172a]/95 backdrop-blur-2xl border border-slate-800 rounded-2xl shadow-2xl animate-fadeIn">
              <div className="flex flex-col space-y-2">
                {navItems.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => handleMobileNav(item.action)}
                    className="px-4 py-2.5 text-sm font-semibold text-left text-slate-200 hover:text-[#00d2b4] hover:bg-slate-800/60 rounded-xl transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
                <div className="pt-3 border-t border-slate-800 flex flex-col gap-2">
                  <button
                    onClick={() => {
                      openResumeModal();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-700 bg-slate-800/60 text-xs font-bold text-white hover:text-[#00d2b4]"
                  >
                    <FileTextIcon className="w-4 h-4 text-[#00d2b4]" />
                    View Complete Resume
                  </button>
                  <button
                    onClick={() => handleMobileNav(scrollToContact)}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#00d2b4] to-[#0ea5e9] text-xs font-bold text-[#080c14]"
                  >
                    Contact Dinu
                  </button>
                </div>
              </div>
            </div>
          )}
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
          transition: isDragging
            ? 'none'
            : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={`fixed right-3 xl:right-6 top-1/2 z-40 hidden lg:flex flex-col liquid-glass border rounded-2xl p-1.5 select-none touch-none ${
          isNavMinimized ? '' : 'gap-1 min-w-[135px]'
        } ${isDragging ? 'cursor-grabbing' : ''}`}
      >
        {isNavMinimized ? (
          <button
            type="button"
            onClick={() => setIsNavMinimized(false)}
            aria-expanded={!isNavMinimized}
            aria-label="Expand navigation pill"
            title="Click to expand navigation · Drag to move"
            className={`relative p-0.5 rounded-xl group focus:outline-none focus:ring-2 focus:ring-[#00d2b4]/60 ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#00d2b4] via-[#0ea5e9] to-[#6366f1] p-[2px] transition-all duration-300 group-hover:shadow-[0_0_20px_rgba(0,210,180,0.5)]">
              <div className="w-full h-full bg-[#080c14] rounded-[10px] flex items-center justify-center">
                <span className="font-sans font-black text-sm tracking-tight text-[#00d2b4] select-none">
                  DS
                </span>
              </div>
            </div>
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#00d2b4] border-2 border-[#080c14] shadow-[0_0_8px_#00d2b4] animate-pulse"
            />
          </button>
        ) : (
          <>
            <div
              onDoubleClick={handleResetNavPosition}
              title="Drag to move · Double-click to reset"
              className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-slate-400 hover:text-slate-200 font-bold border-b border-slate-800/80 mb-0.5 flex items-center justify-between w-full cursor-grab active:cursor-grabbing rounded-t-xl hover:bg-white/[0.04] transition-colors"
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
              </span>
              <span className="flex items-center gap-1.5">
                {(offset.x !== 0 || offset.y !== 0) && (
                  <button
                    type="button"
                    title="Reset nav position"
                    aria-label="Reset navigation pill position"
                    onPointerDown={(e) => e.stopPropagation()}
                    onDoubleClick={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleResetNavPosition();
                    }}
                    className="p-0.5 rounded text-slate-400 hover:text-[#00d2b4] hover:bg-[#00d2b4]/10 transition-colors cursor-pointer"
                  >
                    <svg
                      className="w-3 h-3"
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
                <button
                  type="button"
                  title="Minimize to DS icon"
                  aria-label="Minimize navigation pill"
                  aria-expanded={!isNavMinimized}
                  onPointerDown={(e) => e.stopPropagation()}
                  onDoubleClick={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsNavMinimized(true);
                  }}
                  className="p-0.5 rounded text-slate-400 hover:text-[#00d2b4] hover:bg-[#00d2b4]/10 transition-colors cursor-pointer"
                >
                  <svg
                    className="w-3 h-3"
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
                </button>
                <span className="w-1.5 h-1.5 rounded-full bg-[#00d2b4] animate-pulse" />
              </span>
            </div>

            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.label}
                  onClick={item.action}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 flex items-center justify-between gap-3 text-left group ${
                    isActive
                      ? 'bg-[#00d2b4]/15 text-[#00d2b4] font-bold border border-[#00d2b4]/30 shadow-sm shadow-[#00d2b4]/10'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/70 border border-transparent'
                  }`}
                >
                  <span className="tracking-tight">{item.label}</span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full transition-all duration-200 flex-shrink-0 ${
                      isActive
                        ? 'bg-[#00d2b4] scale-125 shadow-[0_0_8px_#00d2b4]'
                        : 'bg-slate-600 group-hover:bg-[#00d2b4]'
                    }`}
                  />
                </button>
              );
            })}
          </>
        )}
      </nav>
    </>
  );
};

export default Header;
