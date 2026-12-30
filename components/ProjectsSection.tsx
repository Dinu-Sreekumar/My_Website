import React, { forwardRef, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { projectsData } from '../data/index';
import type { Project, ProjectCategory } from '../types/index';
import ProjectCard from './ProjectCard';
import ProjectDetailsModal from './ProjectDetailsModal';
import { TerminalIcon } from './icons/index';
import { MaskedHeading, AsciiTelemetryCanvas } from './animations/index';
import { usePrefersReducedMotion } from './animations/usePrefersReducedMotion';

const VALID_CATEGORIES: ProjectCategory[] = [
  'all',
  'systems-ai',
  'security-fl',
  'fullstack-genai',
  'data-science',
];

const isValidCategory = (value: string | null): value is ProjectCategory =>
  value !== null && VALID_CATEGORIES.includes(value as ProjectCategory);

const readUrlState = () => {
  const searchParams = new URLSearchParams(window.location.search);
  const hash = window.location.hash;
  const hashQueryIndex = hash.indexOf('?');
  const hashParams =
    hashQueryIndex !== -1
      ? new URLSearchParams(hash.slice(hashQueryIndex + 1))
      : new URLSearchParams();

  const rawCategory = searchParams.get('category') ?? hashParams.get('category');
  const rawProject = searchParams.get('project') ?? hashParams.get('project');

  const hasCategoryParam = isValidCategory(rawCategory);
  const category: ProjectCategory = hasCategoryParam ? rawCategory : 'all';
  const project = rawProject
    ? projectsData.find((p) => p.id === rawProject) ?? null
    : null;

  return { category, project, hasCategoryParam };
};

const syncUrlParams = (
  nextCategory: ProjectCategory,
  nextProject: Project | null
) => {
  const url = new URL(window.location.href);

  if (nextCategory !== 'all') {
    url.searchParams.set('category', nextCategory);
  } else {
    url.searchParams.delete('category');
  }

  if (nextProject) {
    url.searchParams.set('project', nextProject.id);
  } else {
    url.searchParams.delete('project');
  }

  if (url.hash.includes('?')) {
    url.hash = url.hash.slice(0, url.hash.indexOf('?'));
  }

  window.history.replaceState(null, '', url.toString());
};

const ProjectsSection = forwardRef<HTMLDivElement>((_, ref) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const initialStateRef = useRef<ReturnType<typeof readUrlState> | null>(null);
  if (initialStateRef.current === null) {
    initialStateRef.current = readUrlState();
  }

  const [activeCategory, setActiveCategory] = useState<ProjectCategory>(
    initialStateRef.current.category
  );
  const [selectedProject, setSelectedProject] = useState<Project | null>(
    initialStateRef.current.project
  );
  const [pillStyle, setPillStyle] = useState({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    visible: false,
    ready: false,
  });

  const sectionRef = useRef<HTMLElement | null>(null);
  const tabsContainerRef = useRef<HTMLDivElement | null>(null);
  const tabButtonRefs = useRef<Partial<Record<ProjectCategory, HTMLButtonElement | null>>>({});
  const activeCategoryRef = useRef(activeCategory);
  const selectedProjectRef = useRef(selectedProject);

  activeCategoryRef.current = activeCategory;
  selectedProjectRef.current = selectedProject;

  const assignRef = (node: HTMLElement | null) => {
    sectionRef.current = node;
    if (typeof ref === 'function') {
      ref(node as HTMLDivElement | null);
    } else if (ref) {
      ref.current = node as HTMLDivElement | null;
    }
  };

  useEffect(() => {
    if (initialStateRef.current?.hasCategoryParam) {
      sectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    }

    const handlePopState = () => {
      const { category, project } = readUrlState();
      setActiveCategory(category);
      setSelectedProject(project);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleSelectCategory = (category: ProjectCategory) => {
    setActiveCategory(category);
    syncUrlParams(category, selectedProjectRef.current);
  };

  const handleOpenProject = (project: Project) => {
    setSelectedProject(project);
    syncUrlParams(activeCategoryRef.current, project);
  };

  const handleCloseProject = useCallback(() => {
    setSelectedProject(null);
    syncUrlParams(activeCategoryRef.current, null);
  }, []);

  const measureActivePill = useCallback(() => {
    const activeButton = tabButtonRefs.current[activeCategory];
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
  }, [activeCategory]);

  useLayoutEffect(() => {
    measureActivePill();

    let rafId: number | null = null;
    if (!pillStyle.ready) {
      rafId = window.requestAnimationFrame(() => {
        setPillStyle((prev) => (prev.ready ? prev : { ...prev, ready: true }));
      });
    }

    const container = tabsContainerRef.current;
    const activeButton = tabButtonRefs.current[activeCategory];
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
  }, [activeCategory, measureActivePill, pillStyle.ready]);

  const filterTabs: { id: ProjectCategory; label: string }[] = [
    { id: 'all', label: 'All Projects' },
    { id: 'systems-ai', label: 'Systems & Linux' },
    { id: 'security-fl', label: 'Federated AI & Security' },
    { id: 'fullstack-genai', label: 'Full-Stack & GenAI' },
    { id: 'data-science', label: 'Data Science & Tools' },
  ];

  const filteredProjects = activeCategory === 'all'
    ? projectsData
    : projectsData.filter((p) => p.category === activeCategory);

  const argusProject = projectsData.find((p) => p.id === 'argus-fl') ?? null;

  return (
    <section ref={assignRef} id="projects" className="py-20 px-4 sm:px-6 lg:px-8 border-t border-slate-800/80 bg-[#060910]">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-[#00d2b4]">
            <TerminalIcon className="w-3.5 h-3.5" />
            <span>PORTFOLIO SHOWCASE</span>
          </div>
          <MaskedHeading
            variant="mask-rise"
            className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight"
            segments={[
              { text: 'Flagship &' },
              { text: 'Production Projects', highlight: true },
            ]}
          />
          <p className="text-slate-400 text-base sm:text-lg">
            A curated collection of systems tools, federated learning intrusion detection pipelines, AI platforms, and data science implementations.
          </p>
        </div>

        <AsciiTelemetryCanvas
          className="mb-10"
          onOpenArgusSpecs={
            argusProject ? () => handleOpenProject(argusProject) : undefined
          }
        />

        {/* Filter Tabs */}
        <div
          ref={tabsContainerRef}
          className="relative flex flex-wrap items-center justify-center gap-2 mb-12"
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
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              ref={(el) => {
                tabButtonRefs.current[tab.id] = el;
              }}
              onClick={() => handleSelectCategory(tab.id)}
              aria-pressed={activeCategory === tab.id}
              className={`relative z-10 whitespace-nowrap px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-colors duration-200 border ${
                activeCategory === tab.id
                  ? 'border-transparent text-[#080c14] font-extrabold'
                  : 'bg-[#0d1320]/45 text-slate-300 hover:text-white hover:bg-slate-800/70 border-slate-800/90'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onOpenDetails={handleOpenProject}
            />
          ))}
        </div>

        {/* Bottom Banner Note */}
        <div className="mt-14 p-6 rounded-lg glass-card text-center max-w-2xl mx-auto">
          <p className="text-xs font-mono text-slate-400">
            More open-source repositories and utility scripts are available on my{' '}
            <a
              href="https://github.com/Dinu-Sreekumar"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#00d2b4] font-bold squiggle-link"
            >
              GitHub profile @Dinu-Sreekumar
            </a>
          </p>
        </div>

      </div>

      {/* Project Details Modal */}
      <ProjectDetailsModal
        project={selectedProject}
        onClose={handleCloseProject}
      />
    </section>
  );
});

ProjectsSection.displayName = "ProjectsSection";

export default ProjectsSection;
