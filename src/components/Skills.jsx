import React from 'react';
import { skillGroups } from '../data/skills';
import ScrollReveal from './ScrollReveal';
import SkillList from './SkillList';

export default function Skills() {
  return (
    <section id="skills" className="py-12 sm:py-16 md:py-20 md:px-4 bg-white dark:bg-[#0D0D0D] transition-colors duration-300">
      <div className="section-container">
        <ScrollReveal>
          <div className="mb-6 sm:mb-8 border-b border-portfolio-border dark:border-[#242424] pb-5">
            <div className="inline-flex mb-2">
              <span className="pixel-badge">Technical Expertise</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-portfolio-primary dark:text-white">
              Skills &amp; Tech Stack
            </h2>
          </div>
        </ScrollReveal>

        <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {skillGroups.map((group, index) => (
            <ScrollReveal key={group.title} delay={index * 50} innerClassName="group/skill h-full">
              <SkillList title={group.title} items={group.items} />
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
