import React, { forwardRef, useCallback, useEffect, useRef, useState } from 'react';
import { projectsData } from '../data/index';
import type { Project, ProjectCategory } from '../types/index';
import ProjectCard from './ProjectCard';
import ProjectDetailsModal from './ProjectDetailsModal';
import { TerminalIcon } from './icons/index';
import { MaskedHeading, AsciiTelemetryCanvas } from './animations/index';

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

  const sectionRef = useRef<HTMLElement | null>(null);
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
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-xs font-mono font-medium text-[#00d2b4]">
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
        <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleSelectCategory(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 ${
                activeCategory === tab.id
                  ? 'bg-gradient-to-r from-[#00d2b4] to-[#0ea5e9] text-[#080c14] font-extrabold shadow-lg shadow-[#00d2b4]/20 scale-105'
                  : 'bg-slate-900/80 text-slate-300 hover:text-white hover:bg-slate-800 border border-slate-800'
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
        <div className="mt-14 p-6 rounded-2xl glass-card text-center max-w-2xl mx-auto border border-slate-800">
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
