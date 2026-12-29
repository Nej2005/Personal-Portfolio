import React, { useState } from 'react';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Linkedin, 
  Send, 
  CheckCircle2, 
  AlertCircle,
  ExternalLink,
  ArrowUpRight,
  FileText,
} from 'lucide-react';
import { portfolioData } from '../data/portfolioData';
import GitHubProfiles from './GitHubProfiles';
import CopyButton from './CopyButton';
import ScrollReveal from './ScrollReveal';

export default function Contact({ onOpenResume }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });

  const [status, setStatus] = useState({
    submitting: false,
    submitted: false,
    error: null,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setStatus({ submitting: false, submitted: false, error: 'Please fill in all required fields.' });
      return;
    }

    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      setStatus({ submitting: false, submitted: false, error: 'Please enter a valid email address.' });
      return;
    }

    setStatus({ submitting: true, submitted: false, error: null });

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${portfolioData.personal.email}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          message: formData.message,
          _subject: `New Portfolio Contact Message from ${formData.name}`,
          _captcha: 'false'
        })
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok || data.success === 'true' || data.success === true) {
        setStatus({
          submitting: false,
          submitted: true,
          error: null,
        });
        setFormData({ name: '', email: '', message: '' });
      } else {
        throw new Error(data.message || 'Failed to send message.');
      }
    } catch (err) {
      console.warn('Form submission fallback:', err);
      window.location.href = `mailto:${portfolioData.personal.email}?subject=${encodeURIComponent('Portfolio Contact from ' + formData.name)}&body=${encodeURIComponent(formData.message + '\n\nFrom: ' + formData.name + ' (' + formData.email + ')')}`;
      
      setStatus({
        submitting: false,
        submitted: true,
        error: null,
      });
      setFormData({ name: '', email: '', message: '' });
    }
  };

  return (
    <section id="contact" className="py-16 sm:py-20 md:py-32 bg-[#F7F7F3] dark:bg-[#121212] border-t border-[#E8E8E3] dark:border-[#242424] transition-colors duration-300">
      <div className="section-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          <ScrollReveal
            animation="slide-right"
            delay={0}
            className="lg:col-span-5 flex flex-col"
            innerClassName="flex-1 flex flex-col justify-between"
          >
            <div>
              <div className="inline-flex items-center gap-2 mb-2">
                <span className="pixel-badge">
                  GET IN TOUCH
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#111111] dark:text-white leading-tight">
                Have a project in mind?
              </h2>

              <p className="text-xs sm:text-base text-[#555555] dark:text-[#A0A0A0] mt-2 sm:mt-4 leading-relaxed">
                I'm currently open to internship opportunities, collaborations, and interesting IT projects. Feel free to reach out and let's build something together.
              </p>

              <div className="mt-6 sm:mt-8 space-y-3.5 sm:space-y-4">
                {[
                  { label: 'Email', value: portfolioData.personal.email, icon: Mail },
                  { label: 'Primary phone', value: portfolioData.personal.phone, icon: Phone },
                  { label: 'Secondary phone', value: portfolioData.personal.secondaryPhone, icon: Phone },
                ].map(({ label, value, icon: Icon }) => value && (
                  <div key={label} className="flex items-center gap-2 text-[#333333] dark:text-[#CCCCCC]">
                    <a
                      href={Icon === Mail ? `mailto:${value}` : `tel:${value.replace(/\s+/g, '')}`}
                      className="group flex min-w-0 flex-1 items-center gap-3 sm:gap-3.5 hover:text-black dark:hover:text-white"
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-portfolio-border bg-white transition-colors group-hover:border-current dark:border-[#2C2C2C] dark:bg-[#181818]">
                        <Icon size={16} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[10px] sm:text-[11px] uppercase font-bold text-neutral-500 dark:text-neutral-400">{label}</span>
                        <span className="font-medium text-xs sm:text-sm [overflow-wrap:anywhere]">{value}</span>
                      </span>
                    </a>
                    <CopyButton value={value} label={label.toLowerCase()} />
                  </div>
                ))}

                <div className="flex items-center gap-3 sm:gap-3.5 text-sm text-[#333333] dark:text-[#CCCCCC] min-w-0">
                  <div className="w-9 h-9 rounded-full bg-white dark:bg-[#181818] border border-[#E8E8E3] dark:border-[#2C2C2C] flex items-center justify-center text-[#111111] dark:text-white flex-shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block text-[10px] sm:text-[11px] uppercase font-bold text-[#888888] dark:text-[#777777]">Location</span>
                    <span className="font-medium text-xs sm:text-sm">{portfolioData.personal.location}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 sm:pt-8 border-t border-[#E8E8E3] dark:border-[#242424] mt-6 sm:mt-8 flex flex-col gap-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#888888] dark:text-[#777777]">
                Profiles & Repositories
              </span>
              
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={portfolioData.personal.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-[#181818] border border-[#E8E8E3] dark:border-[#2C2C2C] text-xs font-semibold text-[#444444] dark:text-[#AAAAAA] hover:text-black dark:hover:text-white hover:border-[#111111] dark:hover:border-white transition-all shadow-2xs group cursor-pointer"
                >
                  <Linkedin className="w-4 h-4 text-[#0077B5] group-hover:scale-105 transition-transform" />
                  <span>LinkedIn Profile</span>
                  <ExternalLink className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                </a>

                <GitHubProfiles contact />

                <button
                  type="button"
                  onClick={onOpenResume}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#111111] dark:bg-white text-white dark:text-[#111111] text-xs font-semibold hover:bg-neutral-800 dark:hover:bg-neutral-100 transition-all shadow-xs group cursor-pointer"
                  title="View Jenny's Formal Resume"
                >
                  <FileText className="w-4 h-4" />
                  <span>Resume</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-80 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </button>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal animation="slide-left" delay={150} className="lg:col-span-7">
            <div className="bg-white dark:bg-[#141414] p-4 sm:p-6 md:p-8 rounded-xl border border-[#E8E8E3] dark:border-[#262626] shadow-subtle">
              {status.submitted ? (
                <div className="py-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-[#111111] dark:text-white">Message Sent Successfully!</h3>
                  <p className="text-xs sm:text-sm text-[#666666] dark:text-[#AAAAAA] max-w-md mx-auto">
                    Thank you for reaching out. Jenny will get back to you as soon as possible.
                  </p>
                  <button
                    onClick={() => setStatus({ submitting: false, submitted: false, error: null })}
                    className="btn-secondary text-xs mt-4"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="name" className="block text-xs font-semibold uppercase tracking-wider text-[#555555] dark:text-[#AAAAAA] mb-1.5">
                      Your Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g. Alex Smith"
                      required
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F7F7F3] dark:bg-[#181818] border border-[#E8E8E3] dark:border-[#2E2E2E] text-xs sm:text-sm text-[#111111] dark:text-white placeholder-[#999999] focus:outline-none focus:border-[#111111] dark:focus:border-white transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-[#555555] dark:text-[#AAAAAA] mb-1.5">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="e.g. alex@example.com"
                      required
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F7F7F3] dark:bg-[#181818] border border-[#E8E8E3] dark:border-[#2E2E2E] text-xs sm:text-sm text-[#111111] dark:text-white placeholder-[#999999] focus:outline-none focus:border-[#111111] dark:focus:border-white transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-xs font-semibold uppercase tracking-wider text-[#555555] dark:text-[#AAAAAA] mb-1.5">
                      Message <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Hi Jenny, I'd like to talk about..."
                      required
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F7F7F3] dark:bg-[#181818] border border-[#E8E8E3] dark:border-[#2E2E2E] text-xs sm:text-sm text-[#111111] dark:text-white placeholder-[#999999] focus:outline-none focus:border-[#111111] dark:focus:border-white transition-colors resize-none"
                    />
                  </div>

                  {status.error && (
                    <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{status.error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={status.submitting}
                    className="btn-primary w-full py-3 text-xs sm:text-sm flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    {status.submitting ? (
                      <span>Sending...</span>
                    ) : (
                      <>
                        <span>Send Message</span>
                        <Send className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </ScrollReveal>

        </div>
      </div>
    </section>
  );
}
