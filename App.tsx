import React, { useEffect, useRef, useState } from 'react';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import AboutSection from './components/AboutSection';
import ExperienceSection from './components/ExperienceSection';
import ProjectsSection from './components/ProjectsSection';
import SkillsSection from './components/SkillsSection';
import CertificationsSection from './components/CertificationsSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import ResumeModal from './components/ResumeModal';
import CommandPalette from './components/CommandPalette';
import { usePrefersReducedMotion } from './components/animations/usePrefersReducedMotion';

const App: React.FC = () => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isAnyModalOpen, setIsAnyModalOpen] = useState(false);
  const [mainOriginY, setMainOriginY] = useState<string>('50%');

  const mainRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLDivElement>(null);
  const experienceRef = useRef<HTMLDivElement>(null);
  const projectsRef = useRef<HTMLDivElement>(null);
  const skillsRef = useRef<HTMLDivElement>(null);
  const certificationsRef = useRef<HTMLDivElement>(null);
  const contactRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    const checkModalOpen = () => {
      const hasOpenModal = Boolean(
        document.querySelector('[role="dialog"][aria-modal="true"]')
      );
      setIsAnyModalOpen((prev) => {
        if (hasOpenModal && !prev && mainRef.current) {
          const rawY =
            window.scrollY + window.innerHeight / 2 - mainRef.current.offsetTop;
          const clampedY = Math.max(
            0,
            Math.min(mainRef.current.offsetHeight, Math.round(rawY))
          );
          setMainOriginY(`${clampedY}px`);
        }
        return hasOpenModal;
      });
    };

    checkModalOpen();

    if (typeof MutationObserver === 'undefined') {
      return;
    }

    const observer = new MutationObserver(checkModalOpen);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['role', 'aria-modal'],
    });

    return () => observer.disconnect();
  }, []);

  const scrollToSection = (ref: React.RefObject<HTMLDivElement | null>) => {
    ref.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <div className="min-h-screen bg-[#080c14] text-slate-100 flex flex-col font-sans selection:bg-[#00d2b4] selection:text-[#080c14]">
      {/* Fixed Header */}
      <Header
        scrollToHome={() => scrollToSection(heroRef)}
        scrollToAbout={() => scrollToSection(aboutRef)}
        scrollToExperience={() => scrollToSection(experienceRef)}
        scrollToProjects={() => scrollToSection(projectsRef)}
        scrollToSkills={() => scrollToSection(skillsRef)}
        scrollToCertifications={() => scrollToSection(certificationsRef)}
        scrollToContact={() => scrollToSection(contactRef)}
        openResumeModal={() => setIsResumeModalOpen(true)}
        openCommandPalette={() => setIsCommandPaletteOpen(true)}
      />

      {/* Main Content Sections */}
      <main
        ref={mainRef}
        style={
          prefersReducedMotion ? undefined : { transformOrigin: `50% ${mainOriginY}` }
        }
        className={`flex-grow ${
          prefersReducedMotion
            ? ''
            : `transition-transform duration-200 ease-out ${
                isAnyModalOpen ? 'scale-[0.99]' : 'scale-100'
              }`
        }`}
      >
        <HeroSection
          ref={heroRef}
          scrollToProjects={() => scrollToSection(projectsRef)}
          scrollToContact={() => scrollToSection(contactRef)}
          openResumeModal={() => setIsResumeModalOpen(true)}
        />
        <AboutSection ref={aboutRef} />
        <ExperienceSection ref={experienceRef} />
        <ProjectsSection ref={projectsRef} />
        <SkillsSection ref={skillsRef} />
        <CertificationsSection ref={certificationsRef} />
        <ContactSection ref={contactRef} />
      </main>

      {/* Footer */}
      <Footer scrollToTop={scrollToTop} />

      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onToggle={() => setIsCommandPaletteOpen((prev) => !prev)}
        scrollToHome={() => scrollToSection(heroRef)}
        scrollToAbout={() => scrollToSection(aboutRef)}
        scrollToExperience={() => scrollToSection(experienceRef)}
        scrollToProjects={() => scrollToSection(projectsRef)}
        scrollToSkills={() => scrollToSection(skillsRef)}
        scrollToCertifications={() => scrollToSection(certificationsRef)}
        scrollToContact={() => scrollToSection(contactRef)}
        openResumeModal={() => setIsResumeModalOpen(true)}
      />

      {/* Resume Modal */}
      <ResumeModal
        isOpen={isResumeModalOpen}
        onClose={() => setIsResumeModalOpen(false)}
      />
    </div>
  );
};

export default App;
