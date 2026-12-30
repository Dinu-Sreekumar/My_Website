import React, { useEffect, useMemo, useRef, useState } from 'react';
import { personalInfo, projectsData } from '../data/index';
import type { ProjectCategory } from '../types/index';
import { CloseIcon, TerminalIcon } from './icons/index';
import { usePrefersReducedMotion } from './animations/usePrefersReducedMotion';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onToggle: () => void;
  scrollToHome: () => void;
  scrollToAbout: () => void;
  scrollToExperience: () => void;
  scrollToProjects: () => void;
  scrollToSkills: () => void;
  scrollToCertifications: () => void;
  scrollToContact: () => void;
  openResumeModal: () => void;
}

interface CommandEntry {
  id: string;
  command: string;
  description: string;
  group: string;
  run: () => void;
}

interface OutputEntry {
  id: number;
  promptCommand: string;
  lines: string[];
  isError?: boolean;
}

const VALID_CATEGORIES: ProjectCategory[] = [
  'all',
  'systems-ai',
  'security-fl',
  'fullstack-genai',
  'data-science',
];

const TYPEWRITER_PROMPTS = [
  'help',
  'open deskguard-mcp',
  'open devdesk',
  'open argus-fl',
  'projects systems-ai',
  'goto certifications',
  'resume',
];

const STATIC_PLACEHOLDER = 'Type a command (e.g. help, open argus, projects systems-ai)...';

const useTypewriterPrompt = (active: boolean): string => {
  const [promptIndex, setPromptIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!active) {
      setPromptIndex(0);
      setCharIndex(0);
      setIsDeleting(false);
      return;
    }

    const currentPrompt = TYPEWRITER_PROMPTS[promptIndex];
    let delay = isDeleting ? 35 : 65;

    if (!isDeleting && charIndex === currentPrompt.length) {
      delay = 1400;
    } else if (isDeleting && charIndex === 0) {
      delay = 300;
    }

    const timeoutId = window.setTimeout(() => {
      if (!isDeleting) {
        if (charIndex < currentPrompt.length) {
          setCharIndex((prev) => prev + 1);
        } else {
          setIsDeleting(true);
        }
      } else if (charIndex > 0) {
        setCharIndex((prev) => prev - 1);
      } else {
        setIsDeleting(false);
        setPromptIndex((prev) => (prev + 1) % TYPEWRITER_PROMPTS.length);
      }
    }, delay);

    return () => window.clearTimeout(timeoutId);
  }, [active, charIndex, isDeleting, promptIndex]);

  if (!active) {
    return '';
  }

  return TYPEWRITER_PROMPTS[promptIndex].slice(0, charIndex);
};

const HELP_LINES = [
  'help                         List available CLI commands',
  'goto <section>               Jump to home | about | experience | projects | skills | certifications | contact',
  'home | about | ...           Quick section aliases (same as goto <section>)',
  'projects [category]          Filter projects (all | systems-ai | security-fl | fullstack-genai | data-science)',
  'open <project-name-or-id>    Open project System Specs modal (e.g. open devdesk, open argus)',
  'resume                       Open interactive resume modal',
  'github | linkedin            Open external profile in a new tab',
  'clear                        Clear terminal output',
];

const isEditableElement = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  const tagName = target.tagName;
  return (
    tagName === 'INPUT' ||
    tagName === 'TEXTAREA' ||
    tagName === 'SELECT' ||
    target.isContentEditable
  );
};

const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onToggle,
  scrollToHome,
  scrollToAbout,
  scrollToExperience,
  scrollToProjects,
  scrollToSkills,
  scrollToCertifications,
  scrollToContact,
  openResumeModal,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [hasNavigated, setHasNavigated] = useState(false);
  const [outputLog, setOutputLog] = useState<OutputEntry[]>([]);

  const prefersReducedMotion = usePrefersReducedMotion();
  const isTypewriterActive = isOpen && query === '' && !prefersReducedMotion;
  const typedPlaceholder = useTypewriterPrompt(isTypewriterActive);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const outputIdRef = useRef(0);

  const sectionActions: Record<string, () => void> = useMemo(
    () => ({
      home: scrollToHome,
      about: scrollToAbout,
      experience: scrollToExperience,
      projects: scrollToProjects,
      skills: scrollToSkills,
      certifications: scrollToCertifications,
      contact: scrollToContact,
    }),
    [
      scrollToHome,
      scrollToAbout,
      scrollToExperience,
      scrollToProjects,
      scrollToSkills,
      scrollToCertifications,
      scrollToContact,
    ]
  );

  const appendOutput = (promptCommand: string, lines: string[], isError = false) => {
    outputIdRef.current += 1;
    setOutputLog((prev) => [
      ...prev,
      { id: outputIdRef.current, promptCommand, lines, isError },
    ]);
  };

  const applyProjectsFilter = (category: ProjectCategory) => {
    const url = new URL(window.location.href);
    if (category !== 'all') {
      url.searchParams.set('category', category);
    } else {
      url.searchParams.delete('category');
    }
    url.searchParams.delete('project');
    window.history.replaceState(null, '', url.toString());
    window.dispatchEvent(new PopStateEvent('popstate'));
    scrollToProjects();
    onClose();
  };

  const openProjectSpecs = (needle: string, rawCommand: string) => {
    const normalized = needle.trim().toLowerCase();
    if (!normalized) {
      appendOutput(
        rawCommand,
        ['usage: open <project-name-or-id> (e.g. open devdesk, open argus)'],
        true
      );
      return;
    }

    const match =
      projectsData.find(
        (p) =>
          p.id.toLowerCase() === normalized ||
          p.name.toLowerCase() === normalized
      ) ??
      projectsData.find(
        (p) =>
          p.id.toLowerCase().includes(normalized) ||
          p.name.toLowerCase().includes(normalized)
      );

    if (!match) {
      appendOutput(
        rawCommand,
        [`project not found: "${needle}". Try "open argus" or "open devdesk".`],
        true
      );
      return;
    }

    const url = new URL(window.location.href);
    url.searchParams.set('project', match.id);
    window.history.replaceState(null, '', url.toString());
    window.dispatchEvent(new PopStateEvent('popstate'));
    onClose();
  };

  const commands: CommandEntry[] = useMemo(
    () => [
      {
        id: 'help',
        command: 'help',
        description: 'Show all available CLI commands and aliases',
        group: 'system',
        run: () => {
          appendOutput('help', HELP_LINES);
          setQuery('');
        },
      },
      {
        id: 'goto-home',
        command: 'goto home',
        description: 'Scroll to Hero section (alias: home)',
        group: 'nav',
        run: () => {
          scrollToHome();
          onClose();
        },
      },
      {
        id: 'goto-about',
        command: 'goto about',
        description: 'Scroll to Philosophy & Education (alias: about)',
        group: 'nav',
        run: () => {
          scrollToAbout();
          onClose();
        },
      },
      {
        id: 'goto-experience',
        command: 'goto experience',
        description: 'Scroll to Experience & Leadership (alias: experience)',
        group: 'nav',
        run: () => {
          scrollToExperience();
          onClose();
        },
      },
      {
        id: 'goto-projects',
        command: 'goto projects',
        description: 'Scroll to Projects showcase (alias: projects)',
        group: 'nav',
        run: () => {
          scrollToProjects();
          onClose();
        },
      },
      {
        id: 'projects-all',
        command: 'projects all',
        description: 'Show all projects in portfolio showcase',
        group: 'filter',
        run: () => applyProjectsFilter('all'),
      },
      {
        id: 'projects-systems-ai',
        command: 'projects systems-ai',
        description: 'Filter Projects by Systems & Linux',
        group: 'filter',
        run: () => applyProjectsFilter('systems-ai'),
      },
      {
        id: 'projects-security-fl',
        command: 'projects security-fl',
        description: 'Filter Projects by Federated AI & Security',
        group: 'filter',
        run: () => applyProjectsFilter('security-fl'),
      },
      {
        id: 'projects-fullstack-genai',
        command: 'projects fullstack-genai',
        description: 'Filter Projects by Full-Stack & GenAI',
        group: 'filter',
        run: () => applyProjectsFilter('fullstack-genai'),
      },
      {
        id: 'projects-data-science',
        command: 'projects data-science',
        description: 'Filter Projects by Data Science & Tools',
        group: 'filter',
        run: () => applyProjectsFilter('data-science'),
      },
      {
        id: 'goto-skills',
        command: 'goto skills',
        description: 'Scroll to Technical Skills (alias: skills)',
        group: 'nav',
        run: () => {
          scrollToSkills();
          onClose();
        },
      },
      {
        id: 'goto-certifications',
        command: 'goto certifications',
        description: 'Scroll to Certifications (alias: certifications)',
        group: 'nav',
        run: () => {
          scrollToCertifications();
          onClose();
        },
      },
      {
        id: 'goto-contact',
        command: 'goto contact',
        description: 'Scroll to Contact section (alias: contact)',
        group: 'nav',
        run: () => {
          scrollToContact();
          onClose();
        },
      },
      ...projectsData.map((project) => ({
        id: `open-${project.id}`,
        command: `open ${project.id}`,
        description: `Open System Specs for ${project.name}`,
        group: 'specs',
        run: () => openProjectSpecs(project.id, `open ${project.id}`),
      })),
      {
        id: 'resume',
        command: 'resume',
        description: 'Open Interactive Resume modal',
        group: 'action',
        run: () => {
          onClose();
          openResumeModal();
        },
      },
      {
        id: 'github',
        command: 'github',
        description: 'Open GitHub profile in a new tab',
        group: 'link',
        run: () => {
          window.open(personalInfo.github, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
      {
        id: 'linkedin',
        command: 'linkedin',
        description: 'Open LinkedIn profile in a new tab',
        group: 'link',
        run: () => {
          window.open(personalInfo.linkedin, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
      {
        id: 'clear',
        command: 'clear',
        description: 'Clear inline terminal output',
        group: 'system',
        run: () => {
          setOutputLog([]);
          setQuery('');
        },
      },
    ],
    [
      scrollToHome,
      scrollToAbout,
      scrollToExperience,
      scrollToProjects,
      scrollToSkills,
      scrollToCertifications,
      scrollToContact,
      openResumeModal,
      onClose,
    ]
  );

  const filteredCommands = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return commands;
    }

    return commands.filter(
      (entry) =>
        entry.command.toLowerCase().includes(trimmed) ||
        entry.description.toLowerCase().includes(trimmed) ||
        entry.group.toLowerCase().includes(trimmed)
    );
  }, [commands, query]);

  useEffect(() => {
    setSelectedIndex(0);
    setHasNavigated(false);
  }, [query]);

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      const isPaletteShortcut =
        (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k';

      if (isPaletteShortcut) {
        if (!isOpen && isEditableElement(event.target)) {
          return;
        }
        if (
          isOpen &&
          isEditableElement(event.target) &&
          event.target !== inputRef.current
        ) {
          return;
        }
        event.preventDefault();
        onToggle();
        return;
      }

      if (event.key === 'Escape' && isOpen) {
        if (
          isEditableElement(event.target) &&
          event.target !== inputRef.current
        ) {
          return;
        }
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isOpen, onClose, onToggle]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    setQuery('');
    setSelectedIndex(0);
    setHasNavigated(false);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const rafId = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      document.body.style.overflow = previousOverflow;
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
  }, [isOpen]);

  const executeRawCommand = (rawInput: string) => {
    const trimmed = rawInput.trim();
    if (!trimmed) {
      return;
    }

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');

    if (cmd === 'help') {
      appendOutput(trimmed, HELP_LINES);
      setQuery('');
      return;
    }

    if (cmd === 'clear') {
      setOutputLog([]);
      setQuery('');
      return;
    }

    if (cmd === 'resume') {
      onClose();
      openResumeModal();
      return;
    }

    if (cmd === 'github') {
      window.open(personalInfo.github, '_blank', 'noopener,noreferrer');
      onClose();
      return;
    }

    if (cmd === 'linkedin') {
      window.open(personalInfo.linkedin, '_blank', 'noopener,noreferrer');
      onClose();
      return;
    }

    if (cmd === 'goto') {
      const target = arg.toLowerCase();
      const action = sectionActions[target];
      if (action) {
        action();
        onClose();
        return;
      }
      appendOutput(
        trimmed,
        [
          `unknown section: "${arg}". Available: ${Object.keys(sectionActions).join(', ')}`,
        ],
        true
      );
      return;
    }

    if (cmd === 'projects') {
      if (!arg) {
        scrollToProjects();
        onClose();
        return;
      }

      const categoryArg = arg.toLowerCase() as ProjectCategory;
      if (VALID_CATEGORIES.includes(categoryArg)) {
        applyProjectsFilter(categoryArg);
        return;
      }

      appendOutput(
        trimmed,
        [`invalid category: "${arg}". Use: ${VALID_CATEGORIES.join(' | ')}`],
        true
      );
      return;
    }

    if (sectionActions[cmd]) {
      sectionActions[cmd]();
      onClose();
      return;
    }

    if (cmd === 'open') {
      openProjectSpecs(arg, trimmed);
      return;
    }

    appendOutput(
      trimmed,
      [`command not found: ${cmd}. Type "help" to view available commands.`],
      true
    );
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      if (filteredCommands.length === 0) return;
      event.preventDefault();
      setHasNavigated(true);
      setSelectedIndex((prev) => (prev + 1) % filteredCommands.length);
      return;
    }

    if (event.key === 'ArrowUp') {
      if (filteredCommands.length === 0) return;
      event.preventDefault();
      setHasNavigated(true);
      setSelectedIndex(
        (prev) => (prev - 1 + filteredCommands.length) % filteredCommands.length
      );
      return;
    }

    if (event.key === 'Tab') {
      if (filteredCommands.length === 0) return;
      event.preventDefault();
      const highlighted = filteredCommands[selectedIndex] ?? filteredCommands[0];
      setQuery(highlighted.command);
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      if (hasNavigated && filteredCommands[selectedIndex]) {
        filteredCommands[selectedIndex].run();
        return;
      }

      if (!query.trim() && filteredCommands[selectedIndex]) {
        filteredCommands[selectedIndex].run();
        return;
      }

      executeRawCommand(query);
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-start justify-center pt-[10vh] sm:pt-[14vh] px-4 bg-black/80 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="CLI Command Palette"
    >
      <div
        className="relative w-full max-w-2xl rounded-lg overflow-hidden bg-[#0d1320] border border-slate-800 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800/80 bg-[#080c14]/70">
          <div className="flex items-center gap-1.5 text-xs font-mono text-slate-400">
            <TerminalIcon className="w-3.5 h-3.5 text-[#00d2b4]" />
            <span>dinu@cusat:~</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors"
            aria-label="Close command palette"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-slate-800/80 bg-[#080c14]/55">
          <span className="font-mono text-xs sm:text-sm font-bold text-[#00d2b4] shrink-0 select-none">
            dinu@cusat:~$
          </span>
          <div className="relative flex-1 min-w-0 flex items-center">
            {isTypewriterActive && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center text-sm font-mono text-slate-400 overflow-hidden whitespace-nowrap"
              >
                <span className="truncate">{typedPlaceholder}</span>
                <span className="inline-block w-2 h-4 ml-0.5 bg-[#00d2b4]/80 animate-cursor-blink shrink-0" />
              </div>
            )}
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder={STATIC_PLACEHOLDER}
              aria-label="Terminal command input"
              spellCheck={false}
              autoComplete="off"
              className={`w-full bg-transparent text-sm font-mono text-slate-100 rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00d2b4]/60 ${
                prefersReducedMotion
                  ? 'placeholder-slate-400 caret-[#00d2b4]'
                  : `placeholder-transparent ${query === '' ? 'caret-transparent' : 'caret-[#00d2b4]'}`
              }`}
            />
          </div>
        </div>

        {outputLog.length > 0 && (
          <div className="px-4 py-3 border-b border-slate-800/80 bg-[#050810]/85 max-h-48 overflow-y-auto space-y-2.5 font-mono text-xs">
            {outputLog.map((entry) => (
              <div key={entry.id} className="space-y-1">
                <div className="flex items-center gap-2 text-slate-300">
                  <span className="text-[#00d2b4] font-bold">dinu@cusat:~$</span>
                  <span>{entry.promptCommand}</span>
                </div>
                <div
                  className={`pl-3 border-l space-y-0.5 ${
                    entry.isError
                      ? 'border-rose-500/50 text-rose-300'
                      : 'border-[#00d2b4]/40 text-slate-300'
                  }`}
                >
                  {entry.lines.map((line, index) => (
                    <div key={index} className="whitespace-pre-wrap leading-relaxed">
                      {line}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="max-h-72 overflow-y-auto p-2 bg-[#080c14]/45">
          {filteredCommands.length === 0 ? (
            <div className="px-3 py-6 text-center font-mono text-xs text-slate-400">
              No matching suggestions. Press{' '}
              <kbd className="px-1.5 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-slate-200">
                Enter
              </kbd>{' '}
              to execute or type <span className="text-[#00d2b4]">help</span>.
            </div>
          ) : (
            <div className="space-y-1">
              {filteredCommands.map((entry, index) => {
                const isSelected = index === selectedIndex;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onMouseEnter={() => {
                      setSelectedIndex(index);
                      setHasNavigated(true);
                    }}
                    onClick={entry.run}
                    className={`w-full px-3 py-2 rounded-md text-left flex items-center justify-between gap-3 transition-colors ${
                      isSelected
                        ? 'bg-[#00d2b4]/15 border border-[#00d2b4]/35 text-white'
                        : 'border border-transparent text-slate-300 hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="min-w-0 flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-3">
                      <span className="font-mono text-xs font-bold text-[#00d2b4] shrink-0">
                        {entry.command}
                      </span>
                      <span className="text-xs text-slate-400 truncate">
                        {entry.description}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-900/90 border border-slate-800 text-slate-400 shrink-0">
                      {entry.group}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="px-4 py-2 border-t border-slate-800/80 bg-[#080c14]/75 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
          <div className="flex items-center gap-3">
            <span>↑↓ navigate</span>
            <span>Tab complete</span>
            <span>Enter run</span>
          </div>
          <span>Esc close</span>
        </div>
      </div>
    </div>
  );
};

export default CommandPalette;
