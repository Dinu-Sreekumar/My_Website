import React, { forwardRef, useEffect, useState } from 'react';
import { personalInfo } from '../data/index';
import { 
  GithubIcon, 
  LinkedinIcon, 
  MailIcon, 
  LocationIcon, 
  FileTextIcon 
} from './icons/index';
import {
  CircularPathBadge,
  CountUpMetric,
  usePrefersReducedMotion,
} from './animations/index';

interface HeroSectionProps {
  scrollToProjects: () => void;
  scrollToContact: () => void;
  openResumeModal: () => void;
}

const MAGNETIC_MAX_OFFSET = 6;

function useMagneticButton(prefersReducedMotion: boolean, maxOffset = MAGNETIC_MAX_OFFSET) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isTracking, setIsTracking] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      setOffset({ x: 0, y: 0 });
      setIsTracking(false);
      setIsPressed(false);
    }
  }, [prefersReducedMotion]);

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion || e.pointerType !== 'mouse') {
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return;
    }

    const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);

    const clampedX = Math.max(-1, Math.min(1, relX)) * maxOffset;
    const clampedY = Math.max(-1, Math.min(1, relY)) * maxOffset;
    const magnitude = Math.hypot(clampedX, clampedY);
    const factor = magnitude > maxOffset ? maxOffset / magnitude : 1;

    setIsTracking(true);
    setOffset({
      x: clampedX * factor,
      y: clampedY * factor,
    });
  };

  const reset = () => {
    setIsTracking(false);
    setIsPressed(false);
    setOffset({ x: 0, y: 0 });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!prefersReducedMotion && e.pointerType === 'mouse') {
      setIsPressed(true);
    }
  };

  const onPointerUp = () => {
    setIsPressed(false);
  };

  const style: React.CSSProperties | undefined = prefersReducedMotion
    ? undefined
    : {
        transform: `translate3d(${offset.x.toFixed(2)}px, ${offset.y.toFixed(2)}px, 0)${
          isPressed ? ' scale(0.99)' : ''
        }`,
        transitionProperty: 'transform, color, background-color, border-color',
        transitionDuration: isTracking ? '120ms, 200ms, 200ms, 200ms' : '320ms, 200ms, 200ms, 200ms',
        transitionTimingFunction: isTracking
          ? 'cubic-bezier(0.2, 0.8, 0.2, 1), ease, ease, ease'
          : 'cubic-bezier(0.22, 1, 0.36, 1), ease, ease, ease',
      };

  return {
    style,
    handlers: {
      onPointerMove,
      onPointerLeave: reset,
      onPointerCancel: reset,
      onPointerDown,
      onPointerUp,
      onBlur: reset,
    },
  };
}

const HeroSection = forwardRef<HTMLDivElement, HeroSectionProps>(
  ({ scrollToProjects, scrollToContact, openResumeModal }, ref) => {
    const prefersReducedMotion = usePrefersReducedMotion();
    const primaryMagnetic = useMagneticButton(prefersReducedMotion);
    const secondaryMagnetic = useMagneticButton(prefersReducedMotion);

    return (
      <section 
        ref={ref} 
        id="about" 
        className="relative min-h-[92vh] flex items-center justify-center pt-28 pb-16 px-4 sm:px-6 lg:px-8 bg-mesh-dark overflow-hidden"
      >
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none subtle-grid" />

        <div className="max-w-7xl mx-auto w-full relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Column: Text & CTAs */}
            <div className="lg:col-span-7 text-center lg:text-left space-y-6">
              
              {/* Availability Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-[#0d1320] border border-[#00d2b4]/30">
                <span className="w-2 h-2 rounded-full bg-[#00d2b4] flex-shrink-0" aria-hidden="true" />
                <span className="text-xs font-semibold text-slate-200 tracking-wide">
                  {personalInfo.availabilityStatus}
                </span>
              </div>

              {/* Headline */}
              <div className="space-y-2">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight">
                  Hi, I'm <span className="gradient-text-primary">{personalInfo.name}</span>
                </h1>
                <p className="text-xl sm:text-2xl font-bold text-slate-200">
                  {personalInfo.roleTitle}
                </p>
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-1">
                  <span className="px-3 py-1 rounded-md text-xs font-mono font-medium bg-[#0d1320] text-slate-300 border border-slate-800">
                    MCA @ CUSAT
                  </span>
                  <span className="px-3 py-1 rounded-md text-xs font-mono font-medium bg-[#0d1320] text-slate-300 border border-slate-800">
                    Edge Federated AI
                  </span>
                  <span className="px-3 py-1 rounded-md text-xs font-mono font-medium bg-[#0d1320] text-slate-300 border border-slate-800">
                    Low-Latency Systems
                  </span>
                </div>
              </div>

              {/* Bio Description */}
              <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
                {personalInfo.bio}
              </p>

              {/* Location Badge */}
              <div className="flex items-center justify-center lg:justify-start gap-2 text-xs font-medium text-slate-400">
                <LocationIcon className="w-4 h-4 text-[#00d2b4]" />
                <span>Based in {personalInfo.location}</span>
                <span className="mx-2 text-slate-400">·</span>
                <span className="text-[#00d2b4]">Cochin University of Science and Technology</span>
              </div>

              {/* Call-to-action buttons */}
              <div className="flex flex-wrap gap-4 justify-center lg:justify-start pt-2">
                <button
                  onClick={scrollToProjects}
                  style={primaryMagnetic.style}
                  {...primaryMagnetic.handlers}
                  className={`px-6 py-3.5 rounded-lg bg-[#00d2b4] hover:bg-[#00bda2] text-[#080c14] font-extrabold text-sm tracking-wide ${
                    prefersReducedMotion
                      ? 'transition-colors duration-200 active:scale-[0.99]'
                      : 'transition-transform will-change-transform'
                  }`}
                >
                  Explore Flagship Projects
                </button>

                <button
                  onClick={openResumeModal}
                  style={secondaryMagnetic.style}
                  {...secondaryMagnetic.handlers}
                  className={`px-6 py-3.5 rounded-lg bg-[#0d1320] hover:bg-slate-800 border border-slate-700/80 hover:border-[#00d2b4]/50 text-white font-bold text-sm tracking-wide flex items-center gap-2 ${
                    prefersReducedMotion
                      ? 'transition-colors duration-200'
                      : 'transition-transform will-change-transform'
                  }`}
                >
                  <FileTextIcon className="w-4 h-4 text-[#00d2b4]" />
                  <span>Interactive Resume</span>
                </button>

                <button
                  onClick={scrollToContact}
                  className="px-5 py-3.5 rounded-lg bg-slate-800/60 hover:bg-slate-700/60 border border-slate-700/40 text-slate-300 hover:text-white font-semibold text-sm transition-colors"
                >
                  Contact Me
                </button>
              </div>

              {/* Social Links */}
              <div className="flex items-center justify-center lg:justify-start gap-4 pt-2">
                <a
                  href={personalInfo.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-lg bg-[#0d1320] border border-slate-800 text-slate-400 hover:text-white hover:border-[#00d2b4]/60 hover:bg-slate-800/80 transition-colors duration-200"
                  aria-label="GitHub Profile"
                >
                  <GithubIcon className="w-5 h-5" />
                </a>
                <a
                  href={personalInfo.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-lg bg-[#0d1320] border border-slate-800 text-slate-400 hover:text-white hover:border-[#00d2b4]/60 hover:bg-slate-800/80 transition-colors duration-200"
                  aria-label="LinkedIn Profile"
                >
                  <LinkedinIcon className="w-5 h-5" />
                </a>
                <a
                  href={`mailto:${personalInfo.email}`}
                  className="p-2.5 rounded-lg bg-[#0d1320] border border-slate-800 text-slate-400 hover:text-white hover:border-[#00d2b4]/60 hover:bg-slate-800/80 transition-colors duration-200"
                  aria-label="Send Email"
                >
                  <MailIcon className="w-5 h-5" />
                </a>
              </div>
            </div>

            {/* Right Column: Avatar & Metric Stats Grid */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center">
              
              {/* Profile Image */}
              <div className="relative mb-8">
                <div className="relative w-56 h-56 sm:w-64 sm:h-64 rounded-lg overflow-hidden border border-slate-700/80 bg-[#0d1320] p-1.5">
                  <img
                    src={personalInfo.avatar}
                    alt={personalInfo.name}
                    className="w-full h-full object-cover rounded-md"
                  />
                </div>
                <CircularPathBadge
                  text="AVAILABLE FOR WORK · MCA @ CUSAT · "
                  className="hidden sm:flex absolute -bottom-7 -right-7 z-20"
                />
              </div>

              {/* Stats Highlights Ribbon */}
              <div className="w-full max-w-md grid grid-cols-2 gap-3">
                {personalInfo.stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="glass-card p-3.5 rounded-lg flex flex-col text-center"
                  >
                    <span className="text-xl sm:text-2xl font-black font-mono text-[#00d2b4]">
                      <CountUpMetric value={stat.value} />
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mt-0.5">
                      {stat.label}
                    </span>
                  </div>
                ))}
              </div>

            </div>

          </div>
        </div>
      </section>
    );
  }
);

HeroSection.displayName = "HeroSection";

export default HeroSection;
