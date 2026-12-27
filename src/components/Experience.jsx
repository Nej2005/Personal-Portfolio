import React from 'react';
import { TrendingUp } from 'lucide-react';
import { portfolioData } from '../data/portfolioData';
import ScrollReveal from './ScrollReveal';

export default function Experience() {
  const experiences = portfolioData.experience || [];

  return (
    <section id="experience" className="py-12 sm:py-16 md:py-20 bg-[#F7F7F3] dark:bg-[#121212] border-y border-[#E8E8E3] dark:border-[#242424] transition-colors duration-300">
      <div className="section-container">
        
        <ScrollReveal animation="fade-up" delay={0}>
          <div className="mb-6 sm:mb-8 border-b border-[#E8E8E3] dark:border-[#242424] pb-5">
            <div className="inline-flex items-center gap-2 mb-2">
              <span className="pixel-badge">
                WORK EXPERIENCE
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#111111] dark:text-white">
              Professional Experience
            </h2>
          </div>
        </ScrollReveal>

        <div className="space-y-6">
          {experiences.map((exp, index) => (
            <ScrollReveal key={exp.id || index} animation="fade-up" delay={100}>
              <div className="relative p-6 sm:p-8 bg-white dark:bg-[#141414] rounded-2xl border border-[#E8E8E3] dark:border-[#242424] hover:border-[#111111]/25 dark:hover:border-white/25 transition-all duration-300 ease-out group overflow-hidden">

                {/* Header: Company identity & overall tenure */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#111111] dark:bg-white text-white dark:text-[#111111] flex items-center justify-center font-extrabold text-xs tracking-wider shrink-0">
                      {exp.companyInitials || exp.initials || "CC"}
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-base sm:text-lg font-bold text-[#111111] dark:text-white tracking-tight leading-tight">
                        {exp.company}
                      </h3>
                      <p className="text-xs text-[#777777] dark:text-[#8E8E8E] mt-0.5">
                        {exp.employmentType} · {exp.location}
                      </p>
                    </div>
                  </div>

                  <span className="self-start sm:self-center text-xs font-mono text-[#777777] dark:text-[#8E8E8E] whitespace-nowrap">
                    {exp.period}
                  </span>
                </div>

                {/* Role Timeline */}
                {Array.isArray(exp.roles) && exp.roles.length > 0 ? (
                  <div className="mt-5 pt-5 border-t border-[#EFEFEA] dark:border-[#222222]">
                    <div className="relative space-y-5">
                      {exp.roles.map((roleItem, rIdx) => {
                        const isCurrent = rIdx === 0;
                        const isLast = rIdx === exp.roles.length - 1;
                        return (
                          <div key={rIdx} className="relative pl-6">
                            {!isLast && (
                              <span
                                aria-hidden="true"
                                className="absolute left-[4.5px] top-4 -bottom-5 w-px bg-[#E0E0D9] dark:bg-[#2E2E2E]"
                              />
                            )}
                            <span
                              aria-hidden="true"
                              className={`absolute left-0 top-[6px] w-2.5 h-2.5 rounded-full ${
                                isCurrent
                                  ? 'bg-[#111111] dark:bg-white ring-4 ring-[#111111]/10 dark:ring-white/10'
                                  : 'bg-white dark:bg-[#141414] border-2 border-[#BDBDB5] dark:border-[#4A4A4A]'
                              }`}
                            />

                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h4
                                  className={`text-sm sm:text-[15px] font-semibold tracking-tight ${
                                    isCurrent
                                      ? 'text-[#111111] dark:text-white'
                                      : 'text-[#555555] dark:text-[#B5B5B5]'
                                  }`}
                                >
                                  {roleItem.title}
                                </h4>
                                {roleItem.badge && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#111111] text-white dark:bg-white dark:text-[#111111]">
                                    <TrendingUp className="w-2.5 h-2.5" />
                                    <span>{roleItem.badge}</span>
                                  </span>
                                )}
                              </div>
                              <span className="text-[11px] font-mono text-[#888888] dark:text-[#7E7E7E] whitespace-nowrap">
                                {roleItem.period}
                              </span>
                            </div>

                            {roleItem.summary && (
                              <p
                                className={`text-xs sm:text-[13px] mt-1.5 leading-relaxed ${
                                  isCurrent
                                    ? 'text-[#555555] dark:text-[#A8A8A8]'
                                    : 'text-[#777777] dark:text-[#8E8E8E]'
                                }`}
                              >
                                {roleItem.summary}
                              </p>
                            )}

                            {Array.isArray(roleItem.highlights) && roleItem.highlights.length > 0 && (
                              <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-[#444444] dark:text-[#CCCCCC]">
                                {roleItem.highlights.map((item, idx) => (
                                  <li key={idx} className="flex items-center gap-2">
                                    <span className="w-1 h-1 rounded-full bg-[#111111]/60 dark:bg-white/60 shrink-0" />
                                    <span>{item}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="mt-5 pt-5 border-t border-[#EFEFEA] dark:border-[#222222]">
                    <p className="text-xs sm:text-[13px] text-[#555555] dark:text-[#A8A8A8] leading-relaxed">
                      {exp.summary}
                    </p>
                    {Array.isArray(exp.highlights) && exp.highlights.length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-[#444444] dark:text-[#CCCCCC]">
                        {exp.highlights.map((item, idx) => (
                          <li key={idx} className="flex items-center gap-2">
                            <span className="w-1 h-1 rounded-full bg-[#111111]/60 dark:bg-white/60 shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {/* Minimalist Tech Row */}
                {Array.isArray(exp.technologies) && exp.technologies.length > 0 && (
                  <div className="mt-6 pt-4 border-t border-[#EFEFEA] dark:border-[#222222] flex flex-wrap gap-1.5">
                    {exp.technologies.map((tech, tIdx) => (
                      <span
                        key={tIdx}
                        className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-[#F7F7F3] dark:bg-[#1A1A1A] text-[#555555] dark:text-[#B8B8B8] border border-[#E8E8E2] dark:border-[#2A2A2A]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

              </div>
            </ScrollReveal>
          ))}
        </div>

      </div>
    </section>
  );
}
