import React, { forwardRef, useEffect, useRef, useState } from 'react';
import { personalInfo } from '../data/index';
import { GithubIcon, LinkedinIcon, MailIcon, CopyIcon, CheckIcon, LocationIcon } from './icons/index';
import { MaskedHeading } from './animations/index';
import { usePrefersReducedMotion } from './animations/usePrefersReducedMotion';

type SubmitState = 'idle' | 'submitting' | 'confirmed';

const SUBMIT_PROGRESS_MS = 450;
const CONFIRM_RESET_MS = 4000;

const ContactSection = forwardRef<HTMLDivElement>((_, ref) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const submitTimerRef = useRef<number | null>(null);
  const resetTimerRef = useRef<number | null>(null);

  const clearSubmitTimers = () => {
    if (submitTimerRef.current !== null) {
      window.clearTimeout(submitTimerRef.current);
      submitTimerRef.current = null;
    }
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearSubmitTimers();
    };
  }, []);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(personalInfo.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleFieldChange = (field: keyof typeof formData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (submitState === 'confirmed') {
      clearSubmitTimers();
      setSubmitState('idle');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitState === 'submitting') {
      return;
    }

    const mailtoUrl = `mailto:${personalInfo.email}?subject=${encodeURIComponent(formData.subject || 'Website Inquiry')}&body=${encodeURIComponent(`Hi Dinu,\n\n${formData.message}\n\nFrom: ${formData.name} (${formData.email})`)}`;
    window.location.href = mailtoUrl;

    clearSubmitTimers();

    if (prefersReducedMotion) {
      setSubmitState('confirmed');
      resetTimerRef.current = window.setTimeout(() => {
        resetTimerRef.current = null;
        setSubmitState('idle');
      }, CONFIRM_RESET_MS);
      return;
    }

    setSubmitState('submitting');
    submitTimerRef.current = window.setTimeout(() => {
      submitTimerRef.current = null;
      setSubmitState('confirmed');
      resetTimerRef.current = window.setTimeout(() => {
        resetTimerRef.current = null;
        setSubmitState('idle');
      }, CONFIRM_RESET_MS);
    }, SUBMIT_PROGRESS_MS);
  };

  return (
    <section ref={ref} id="contact" className="py-20 px-4 sm:px-6 lg:px-8 border-t border-slate-800/80 bg-[#080c14] relative">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-[#00d2b4]">
            <MailIcon className="w-3.5 h-3.5" />
            <span>LET'S CONNECT</span>
          </div>
          <MaskedHeading
            variant="mask-rise"
            className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight"
            segments={[
              { text: 'Get In' },
              { text: 'Touch', highlight: true },
            ]}
          />
          <p className="text-slate-400 text-base sm:text-lg">
            Whether you're looking for an engineer specializing in low-latency systems and AI, or want to collaborate on research, my inbox is always open.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Left Column: Direct Contact Info & Cards */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Email Card with 1-Click Copy */}
            <div className="glass-card p-6 rounded-lg space-y-3">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold block">
                Primary Email
              </span>
              <div className="flex items-center justify-between gap-3 bg-[#080c14] p-3 rounded-md border border-slate-800">
                <span className="font-mono text-sm text-white select-all truncate">
                  {personalInfo.email}
                </span>
                <button
                  onClick={handleCopyEmail}
                  className={`px-3 py-1.5 rounded-md border text-xs font-bold transition-colors flex items-center gap-1.5 flex-shrink-0 ${
                    copied
                      ? 'bg-[#00d2b4]/15 border-[#00d2b4]/40 text-[#00d2b4]'
                      : 'bg-slate-800 border-transparent hover:bg-[#00d2b4] text-slate-200 hover:text-[#080c14]'
                  }`}
                  aria-label="Copy email address"
                >
                  {copied ? (
                    <>
                      <CheckIcon className="w-3.5 h-3.5" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <CopyIcon className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Phone & Location Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="glass-card p-5 rounded-lg">
                <span className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold block mb-1">
                  Location
                </span>
                <div className="flex items-center gap-2 text-sm text-white font-semibold">
                  <LocationIcon className="w-4 h-4 text-[#00d2b4]" />
                  <span>{personalInfo.location}</span>
                </div>
              </div>

              <div className="glass-card p-5 rounded-lg">
                <span className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold block mb-1">
                  Phone / WhatsApp
                </span>
                <a
                  href={`tel:${personalInfo.phone}`}
                  className="text-sm font-mono text-white font-semibold hover:text-[#00d2b4] transition-colors"
                >
                  {personalInfo.phone}
                </a>
              </div>
            </div>

            {/* Social & Professional Links */}
            <div className="glass-card p-6 rounded-lg space-y-3">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold block">
                Connect Online
              </span>
              <div className="flex items-center gap-4">
                <a
                  href={personalInfo.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#080c14] border border-slate-800 text-slate-300 hover:text-white hover:border-[#00d2b4]/50 text-xs font-semibold transition-colors"
                >
                  <GithubIcon className="w-4 h-4 text-[#00d2b4]" />
                  <span>GitHub</span>
                </a>
                <a
                  href={personalInfo.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#080c14] border border-slate-800 text-slate-300 hover:text-white hover:border-[#00d2b4]/50 text-xs font-semibold transition-colors"
                >
                  <LinkedinIcon className="w-4 h-4 text-[#00d2b4]" />
                  <span>LinkedIn</span>
                </a>
              </div>
            </div>

          </div>

          {/* Right Column: Interactive Quick Message Form */}
          <div className="lg:col-span-7">
            <div className="glass-card p-6 sm:p-8 rounded-lg">
              <h3 className="text-xl font-bold text-white mb-1">
                Send a Direct Message
              </h3>
              <p className="text-xs text-slate-400 mb-6 font-normal">
                Fill in your details below and your mail client will open with this message prefilled.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold block mb-1.5"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                      placeholder="Jane Doe"
                      className="w-full px-4 py-2.5 rounded-md bg-[#080c14] border border-slate-800 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#00d2b4] focus-visible:ring-2 focus-visible:ring-[#00d2b4]/60 transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold block mb-1.5"
                    >
                      Your Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => handleFieldChange('email', e.target.value)}
                      placeholder="jane@example.com"
                      className="w-full px-4 py-2.5 rounded-md bg-[#080c14] border border-slate-800 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#00d2b4] focus-visible:ring-2 focus-visible:ring-[#00d2b4]/60 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold block mb-1.5"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    value={formData.subject}
                    onChange={(e) => handleFieldChange('subject', e.target.value)}
                    placeholder="Project Inquiry / Opportunity"
                    className="w-full px-4 py-2.5 rounded-md bg-[#080c14] border border-slate-800 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#00d2b4] focus-visible:ring-2 focus-visible:ring-[#00d2b4]/60 transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold block mb-1.5"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => handleFieldChange('message', e.target.value)}
                    placeholder="Hi Dinu, I came across your portfolio and wanted to reach out regarding..."
                    className="w-full px-4 py-2.5 rounded-md bg-[#080c14] border border-slate-800 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#00d2b4] focus-visible:ring-2 focus-visible:ring-[#00d2b4]/60 transition-colors resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitState === 'submitting'}
                  aria-live="polite"
                  className={`relative overflow-hidden w-full py-3.5 rounded-lg border font-extrabold text-xs tracking-wider uppercase focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00d2b4]/60 ${
                    prefersReducedMotion
                      ? ''
                      : 'transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.99]'
                  } ${
                    submitState === 'confirmed'
                      ? 'bg-[#00d2b4]/15 border-[#00d2b4]/60 text-[#00d2b4] hover:bg-[#00d2b4]/20 cursor-pointer'
                      : submitState === 'submitting'
                      ? 'bg-[#00d2b4]/75 border-transparent text-[#080c14] cursor-wait'
                      : 'bg-[#00d2b4] border-transparent hover:bg-[#00bda2] text-[#080c14] cursor-pointer'
                  }`}
                >
                  {!prefersReducedMotion && (
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 bg-[#00e8c6]/60 origin-left ${
                        submitState === 'submitting'
                          ? 'opacity-100 scale-x-100 transition-transform ease-[cubic-bezier(0.22,1,0.36,1)]'
                          : submitState === 'confirmed'
                          ? 'opacity-0 scale-x-100 transition-opacity duration-150'
                          : 'opacity-0 scale-x-0 transition-opacity duration-150'
                      }`}
                      style={
                        submitState === 'submitting'
                          ? { transitionDuration: `${SUBMIT_PROGRESS_MS}ms` }
                          : undefined
                      }
                    />
                  )}

                  <span className="relative z-10 grid place-items-center">
                    <span
                      className={`col-start-1 row-start-1 inline-flex items-center justify-center gap-2 ${
                        prefersReducedMotion ? '' : 'transition-[opacity,transform] duration-200 ease-out'
                      } ${
                        submitState === 'idle'
                          ? 'opacity-100 scale-100'
                          : 'opacity-0 scale-95 pointer-events-none'
                      }`}
                      aria-hidden={submitState !== 'idle'}
                    >
                      Send Message to Dinu
                    </span>

                    <span
                      className={`col-start-1 row-start-1 inline-flex items-center justify-center gap-2 ${
                        prefersReducedMotion ? '' : 'transition-[opacity,transform] duration-200 ease-out'
                      } ${
                        submitState === 'submitting'
                          ? 'opacity-100 scale-100'
                          : 'opacity-0 scale-95 pointer-events-none'
                      }`}
                      aria-hidden={submitState !== 'submitting'}
                    >
                      Opening Mail Client...
                    </span>

                    <span
                      className={`col-start-1 row-start-1 inline-flex items-center justify-center gap-2 ${
                        prefersReducedMotion ? '' : 'transition-[opacity,transform] duration-200 ease-out'
                      } ${
                        submitState === 'confirmed'
                          ? 'opacity-100 scale-100'
                          : 'opacity-0 scale-95 pointer-events-none'
                      }`}
                      aria-hidden={submitState !== 'confirmed'}
                    >
                      <span className="relative inline-flex items-center justify-center w-4 h-4 flex-shrink-0">
                        {submitState === 'confirmed' && !prefersReducedMotion && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 rounded-full border border-[#00d2b4] animate-confirm-pulse-ring"
                          />
                        )}
                        <CheckIcon className="w-4 h-4 relative" />
                      </span>
                      <span>Mail Client Opened</span>
                    </span>
                  </span>
                </button>

                {submitState === 'confirmed' && (
                  <p
                    className={`text-xs text-center text-[#00d2b4] font-mono mt-2 flex items-center justify-center gap-1.5 ${
                      prefersReducedMotion ? '' : 'transition-opacity duration-200'
                    }`}
                  >
                    <CheckIcon className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>Opening your email client to send message!</span>
                  </p>
                )}
              </form>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
});

ContactSection.displayName = "ContactSection";

export default ContactSection;
