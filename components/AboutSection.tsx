import React, { forwardRef } from 'react';
import { educationsData } from '../data/index';
import { GraduationCapIcon } from './icons/index';
import {
  MaskedHeading,
  ScrollRevealParagraph,
  ExplodedArchitectureStack,
} from './animations/index';

const AboutSection = forwardRef<HTMLDivElement>((_, ref) => {
  const pillars = [
    {
      title: "Low-Latency Systems",
      description: (
        <>
          Building zero-cloud POSIX-compliant CLI suites with direct{' '}
          <span className="marker-highlight text-slate-100 font-medium">
            SQLite Write-Ahead Logging (&lt;5ms)
          </span>
          , raw TCP socket probes, and unprivileged Linux procfs introspection.
        </>
      ),
    },
    {
      title: "Edge & Federated AI",
      description: (
        <>
          Architecting decentralized,{' '}
          <span className="marker-highlight text-slate-100 font-medium">
            privacy-preserving machine learning
          </span>{' '}
          using Flower (flwr) and TensorFlow for IoT threat detection and adversarial poisoning defense.
        </>
      ),
    },
    {
      title: "GenAI & Full-Stack",
      description: (
        <>
          Developing scalable Next.js and FastAPI applications with{' '}
          <span className="marker-highlight text-slate-100 font-medium">
            Google Gemini 2.5 Flash RAG pipelines
          </span>
          , Genkit AI backends, and responsive React 19 interfaces.
        </>
      ),
    },
  ];

  return (
    <section ref={ref} id="about-details" className="py-20 px-4 sm:px-6 lg:px-8 border-t border-slate-800/80 bg-[#060910]">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#0d1320] border border-slate-800 text-xs font-mono font-medium text-[#00d2b4]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00d2b4]" aria-hidden="true" />
            <span>ENGINEERING PHILOSOPHY & EDUCATION</span>
          </div>
          <MaskedHeading
            variant="word-stagger"
            className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight"
            segments={[
              { text: 'Bridging' },
              { text: 'Systems Programming', highlight: true },
              { text: 'and' },
              { text: 'Generative AI', highlight: true },
            ]}
          />
          <ScrollRevealParagraph
            text="I combine low-level Linux systems engineering and network telemetry with modern generative and federated machine learning to build robust, privacy-first software."
            className="text-base sm:text-lg leading-relaxed"
          />
        </div>

        {/* 3 Core Technical Pillars */}
        <dl className="mb-14 border-y border-slate-800 divide-y md:divide-y-0 md:divide-x divide-slate-800 grid grid-cols-1 md:grid-cols-3">
          {pillars.map((pillar) => (
            <div
              key={pillar.title}
              className="py-5 md:py-6 md:px-6 first:md:pl-0 last:md:pr-0 space-y-2"
            >
              <dt className="text-sm font-mono font-bold uppercase tracking-wider text-white">
                {pillar.title}
              </dt>
              <dd className="text-sm text-slate-300 leading-relaxed font-normal">
                {pillar.description}
              </dd>
            </div>
          ))}
        </dl>

        <ExplodedArchitectureStack className="mb-20" />

        {/* Education Timeline / Cards */}
        <div className="space-y-8">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-[#00d2b4]/10 text-[#00d2b4] border border-[#00d2b4]/20">
              <GraduationCapIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-white">Academic Journey</h3>
              <p className="text-xs text-slate-400">Formal computer science education and honors</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {educationsData.map((edu) => (
              <div
                key={edu.id}
                className="glass-card p-6 rounded-lg flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <span className={`text-[11px] font-mono px-2.5 py-1 rounded-md font-bold uppercase tracking-wider ${
                      edu.status === 'Current' 
                        ? 'bg-[#00d2b4]/10 text-[#00d2b4] border border-[#00d2b4]/30' 
                        : 'bg-slate-800 text-slate-300 border border-slate-700'
                    }`}>
                      {edu.period}
                    </span>
                    <span className="text-xs font-mono font-bold text-[#00d2b4] bg-[#00d2b4]/10 px-2 py-0.5 rounded-md border border-[#00d2b4]/20">
                      {edu.score}
                    </span>
                  </div>

                  <h4 className="text-lg font-bold text-white mt-2">
                    {edu.degree}
                  </h4>
                  <p className="text-sm font-medium text-slate-300 mb-3">
                    {edu.institution}
                  </p>

                  {edu.highlights && edu.highlights.length > 0 && (
                    <div className="space-y-1.5 mt-3 pt-3 border-t border-slate-800/80">
                      {edu.highlights.map((h, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-slate-300">
                          <span className="text-[#00d2b4] font-mono leading-snug flex-shrink-0" aria-hidden="true">›</span>
                          <span>{h}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="text-[11px] font-mono text-slate-500 mt-4 flex items-center justify-between">
                  <span>{edu.location}</span>
                  <span className="text-slate-400 font-semibold">{edu.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
});

AboutSection.displayName = "AboutSection";

export default AboutSection;
