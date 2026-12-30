import React, { useState, useEffect, useRef } from 'react';
import type { Project } from '../types/index';
import { GithubIcon, ExternalLinkIcon } from './icons/index';
import ImageModal from './ImageModal';
import { usePrefersReducedMotion } from './animations/usePrefersReducedMotion';

interface ProjectCardProps {
  project: Project;
  onOpenDetails?: (project: Project) => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, onOpenDetails }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const timeoutRef = useRef<number | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const resetTimeout = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  };

  useEffect(() => {
    if (
      prefersReducedMotion ||
      isModalOpen ||
      !project.carouselConfig ||
      project.images.length <= 1
    ) {
      resetTimeout();
      return;
    }

    const startCarousel = () => {
      resetTimeout();
      timeoutRef.current = window.setTimeout(() => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % project.images.length);
      }, project.carouselConfig?.autoplayDelay || 4500);
    };

    if (project.carouselConfig?.initialDelay) {
      const initialTimeout = window.setTimeout(startCarousel, project.carouselConfig.initialDelay);
      return () => clearTimeout(initialTimeout);
    } else {
      startCarousel();
    }

    return () => {
      resetTimeout();
    };
  }, [currentIndex, isModalOpen, prefersReducedMotion, project.images.length, project.carouselConfig]);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);
  const isSecurityProject = project.category === 'security-fl';

  return (
    <>
      <div
        className={`glass-card interactive-card rounded-lg flex flex-col overflow-hidden group ${
          isSecurityProject ? 'security-glitch-hover' : ''
        }`}
      >
        
        {/* Project Thumbnail / Carousel / Video Demo */}
        <div className="relative aspect-video w-full overflow-hidden bg-slate-950/80 border-b border-slate-800/80">
          {project.videoUrl ? (
            <div className="relative w-full h-full group/video">
              <video
                src={project.videoUrl}
                preload="metadata"
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
              />
              <button
                onClick={openModal}
                className="absolute inset-0 w-full h-full bg-gradient-to-t from-slate-950/80 via-transparent to-black/30 cursor-zoom-in flex items-center justify-center group-hover/video:bg-black/40 transition-colors"
                aria-label={`Watch full video demo for ${project.name}`}
              >
                <div className="opacity-0 group-hover/video:opacity-100 transition-opacity duration-200 bg-[#080c14]/90 border border-[#00d2b4]/40 text-[#00d2b4] px-3 py-1.5 rounded-md text-xs font-mono font-bold flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00d2b4]" aria-hidden="true" />
                  <span>Click to expand demo</span>
                </div>
              </button>
            </div>
          ) : (
            <button
              onClick={openModal}
              className="w-full h-full block relative cursor-zoom-in"
              aria-label={`View images for ${project.name}`}
            >
              {project.images.map((image, index) => (
                <img
                  key={`${project.id}-${image}-${index}`}
                  src={image}
                  alt={`${project.name} preview ${index + 1}`}
                  loading="lazy"
                  className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                    index === currentIndex ? 'opacity-100' : 'opacity-0 pointer-events-none'
                  }`}
                />
              ))}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-black/20" />
            </button>
          )}

          {/* Top Badges */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none z-10">
            <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-bold uppercase tracking-wider bg-[#080c14]/90 text-[#00d2b4] border border-[#00d2b4]/30">
              {project.badge || project.categoryLabel}
            </span>

            {project.videoUrl ? (
              <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-bold bg-[#080c14]/90 text-[#00d2b4] border border-[#00d2b4]/35 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00d2b4]" aria-hidden="true" />
                <span>Video Demo</span>
              </span>
            ) : project.tier.includes('Tier 1') ? (
              <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-bold bg-[#080c14]/90 text-slate-200 border border-slate-700">
                Tier 1 Flagship
              </span>
            ) : null}
          </div>

          {/* Carousel Dots if multiple images and no video */}
          {!project.videoUrl && project.images.length > 1 && (
            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10 bg-slate-950/70 px-2 py-1 rounded-full backdrop-blur-sm border border-slate-800">
              {project.images.map((_, index) => (
                <button
                  key={index}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentIndex(index);
                  }}
                  className={`w-3 h-1.5 rounded-full transition-[transform,background-color] duration-300 ${
                    index === currentIndex
                      ? 'scale-x-100 bg-[#00d2b4]'
                      : 'scale-x-50 bg-slate-500 hover:bg-slate-300'
                  }`}
                  aria-label={`Go to image ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Card Content */}
        <div className="p-6 flex flex-col flex-grow">
          
          {/* Header Title & GitHub */}
          <div className="flex items-start justify-between gap-4 mb-2">
            <div>
              <h3
                className={`text-xl font-bold text-white group-hover:text-[#00d2b4] transition-colors ${
                  isSecurityProject ? 'security-glitch-target' : ''
                }`}
              >
                {project.name}
              </h3>
              <p className="text-xs font-semibold text-slate-400 mt-0.5">
                {project.tagline}
              </p>
            </div>
            
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg bg-slate-800/80 hover:bg-[#00d2b4] text-slate-300 hover:text-[#080c14] transition-colors duration-200 flex-shrink-0"
              aria-label={`GitHub repository for ${project.name}`}
            >
              <GithubIcon className="w-5 h-5" />
            </a>
          </div>

          {/* Description */}
          <p className="text-xs text-slate-300 font-normal leading-relaxed mb-4 line-clamp-3">
            {project.description}
          </p>

          {/* Highlights Checklist */}
          {project.highlights && project.highlights.length > 0 && (
            <div className="space-y-1.5 mb-5 p-3 rounded-md bg-[#080c14]/80 border border-slate-800">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block font-bold mb-1">
                Architectural Highlights:
              </span>
              {project.highlights.slice(0, 3).map((hl, i) => (
                <div key={i} className="flex items-start gap-2 text-[12px] text-slate-300 leading-snug">
                  <span className="text-[#00d2b4] font-mono leading-snug flex-shrink-0" aria-hidden="true">›</span>
                  <span className="truncate">{hl}</span>
                </div>
              ))}
            </div>
          )}

          {/* Tech Stack Chips */}
          <div className="mt-auto pt-3 border-t border-slate-800/80 flex flex-wrap gap-1.5">
            {project.skills.map((skill) => (
              <span
                key={skill}
                className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800/80 text-slate-300 border border-slate-700/60"
              >
                {skill}
              </span>
            ))}
          </div>

          {/* Bottom Actions */}
          <div className="mt-4 pt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00d2b4] hover:underline"
              >
                <span>View Source Code</span>
                <ExternalLinkIcon className="w-3.5 h-3.5" />
              </a>

              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#00d2b4]/10 border border-[#00d2b4]/30 text-xs font-semibold text-[#00d2b4] hover:bg-[#00d2b4]/20 transition-colors"
                >
                  <span>Live Demo</span>
                  <ExternalLinkIcon className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            {onOpenDetails && (
              <button
                onClick={() => onOpenDetails(project)}
                className="text-xs font-semibold text-slate-400 hover:text-white px-2.5 py-1 rounded-md bg-slate-800/60 hover:bg-slate-700/60 border border-slate-700/40 transition-colors"
              >
                System Specs
              </button>
            )}
          </div>

        </div>
      </div>

      <ImageModal
        isOpen={isModalOpen}
        onClose={closeModal}
        imageUrl={project.images[currentIndex]}
        videoUrl={project.videoUrl}
        title={`${project.name} - ${project.videoUrl ? 'Interactive Demo Video' : 'System View'}`}
      />
    </>
  );
};

export default ProjectCard;
