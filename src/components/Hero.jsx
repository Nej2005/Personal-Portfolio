import React from 'react';
import { ArrowRight, Linkedin, MapPin, FileText, ArrowUpRight } from 'lucide-react';
import { portfolioData } from '../data/portfolioData';
import GitHubProfiles from './GitHubProfiles';
import CopyButton from './CopyButton';
import ScrollReveal from './ScrollReveal';

export default function Hero({ onOpenResume }) {
  return (
    <section id="home" className="relative pt-12 pb-16 sm:pt-20 sm:pb-24 md:pt-28 md:pb-32 bg-white dark:bg-[#0D0D0D] transition-colors duration-300">
      <div className="section-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          
          <div className="lg:col-span-7 flex flex-col items-center text-center lg:items-start lg:text-left space-y-6 sm:space-y-7">
            
            <ScrollReveal animation="fade-up" delay={0}>
              <div className="inline-flex items-center gap-2">
                <span className="pixel-badge">
                  WELCOME
                </span>
              </div>
            </ScrollReveal>

            <ScrollReveal animation="fade-up" delay={100}>
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#111111] dark:text-white leading-[1.15]">
                I'm {portfolioData.personal.name}
              </h1>
            </ScrollReveal>

            <ScrollReveal animation="fade-up" delay={200}>
              <p className="text-sm sm:text-lg text-[#555555] dark:text-[#A0A0A0] max-w-2xl leading-relaxed font-normal">
                {portfolioData.personal.headline}
              </p>
            </ScrollReveal>

            <ScrollReveal animation="fade-up" delay={300}>
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1 sm:pt-2">
                <a
                  href="#projects"
                  className="btn-primary flex items-center gap-2 group"
                >
                  <span>View My Work</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </a>

                <button
                  type="button"
                  onClick={onOpenResume}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#F7F7F3] dark:bg-[#181818] text-[#111111] dark:text-[#EDEDED] border border-[#D5D5CF] dark:border-[#333333] text-sm font-medium rounded-full transition-all duration-200 hover:border-[#111111] dark:hover:border-white hover:bg-neutral-100 dark:hover:bg-[#222222] active:scale-[0.98] shadow-2xs group cursor-pointer"
                  aria-label="View Resume"
                  title="View Jenny's Formal Resume"
                >
                  <FileText className="w-4 h-4 text-[#555555] dark:text-[#AAAAAA] group-hover:text-[#111111] dark:group-hover:text-white transition-colors" />
                  <span>Resume</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-70 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </button>
              </div>
            </ScrollReveal>

            <ScrollReveal animation="fade-up" delay={400}>
              <div className="grid grid-cols-[repeat(5,auto)] items-center gap-x-3 sm:gap-x-5">
                <GitHubProfiles />
                <span aria-hidden="true" className="h-3 w-px bg-neutral-300 dark:bg-neutral-700" />
                <a
                  href={portfolioData.personal.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="profile-action"
                  aria-label="LinkedIn Profile"
                  title="LinkedIn Profile"
                >
                  <Linkedin className="w-4 h-4" />
                  <span>LinkedIn</span>
                </a>
                <span aria-hidden="true" className="h-3 w-px bg-neutral-300 dark:bg-neutral-700" />
                <CopyButton value={portfolioData.personal.email} label="email" profile />
              </div>
            </ScrollReveal>

          </div>

          <div className="lg:col-span-5 flex flex-col items-center lg:items-end justify-center pt-8 lg:pt-0">
            <ScrollReveal animation="scale-up" delay={200}>
              <div className="flex flex-col items-center">
                
                <div className="relative w-48 h-48 sm:w-64 sm:h-64 lg:w-80 lg:h-80 rounded-full p-2 bg-[#F7F7F3] dark:bg-[#181818] border border-[#E8E8E3] dark:border-[#2C2C2C] shadow-subtle group">
                  <div className="w-full h-full rounded-full overflow-hidden bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center relative">
                    <img
                      src={portfolioData.personal.profileImage}
                      alt={portfolioData.personal.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        e.currentTarget.parentElement.innerHTML = `
                          <div class="w-full h-full bg-[#111111] dark:bg-white text-white dark:text-[#111111] flex items-center justify-center text-5xl font-bold tracking-wider">
                            ${portfolioData.personal.initials}
                          </div>
                        `;
                      }}
                    />
                  </div>
                </div>

                <div className="mt-4 sm:mt-5 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F7F7F3] dark:bg-[#181818] border border-[#E8E8E3] dark:border-[#2C2C2C] text-xs text-[#555555] dark:text-[#AAAAAA]">
                  <MapPin className="w-3.5 h-3.5 text-[#111111] dark:text-[#EDEDED]" />
                  <span className="font-medium text-xs text-[#222222] dark:text-[#EDEDED]">{portfolioData.personal.location}</span>
                </div>

              </div>
            </ScrollReveal>
          </div>

        </div>
      </div>
    </section>
  );
}
