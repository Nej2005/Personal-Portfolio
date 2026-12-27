import React, { useState } from 'react';
import { portfolioData } from '../data/portfolioData';
import ProjectCard from './ProjectCard';
import ProjectGalleryModal from './ProjectGalleryModal';
import ScrollReveal from './ScrollReveal';

export default function Projects() {
  const [activeGalleryProject, setActiveGalleryProject] = useState(null);

  return (
    <section id="projects" className="py-16 sm:py-20 md:py-32 bg-white dark:bg-[#0D0D0D] transition-colors duration-300">
      <div className="section-container">
        
        <ScrollReveal animation="fade-up" delay={0}>
          <div className="mb-8 sm:mb-12 border-b border-[#E8E8E3] dark:border-[#242424] pb-6">
            <div className="inline-flex items-center gap-2 mb-2">
              <span className="pixel-badge">
                PROJECTS & SYSTEM BUILDS
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#111111] dark:text-white">
              Featured Systems & Applications
            </h2>
            <p className="text-xs sm:text-base text-[#666666] dark:text-[#A0A0A0] mt-2 sm:mt-3 leading-relaxed max-w-3xl">
              A showcase of web systems, desktop apps, browser extensions, and practical software engineering projects.
            </p>
          </div>
        </ScrollReveal>

        <div className="flex flex-wrap justify-center gap-6 sm:gap-8">
          {portfolioData.projects.map((project, index) => (
            <ScrollReveal
              key={project.id}
              animation="fade-up"
              delay={index * 120}
              threshold={0.18}
              className="flex flex-col w-full md:w-[calc((100%_-_2rem)/2)] lg:w-[calc((100%_-_4rem)/3)]"
              innerClassName="flex-1 flex flex-col"
            >
              <ProjectCard
                project={project}
                index={index + 1}
                onOpenGallery={project.gallery?.length ? () => setActiveGalleryProject(project) : undefined}
              />
            </ScrollReveal>
          ))}
        </div>

      </div>

      <ProjectGalleryModal
        project={activeGalleryProject}
        onClose={() => setActiveGalleryProject(null)}
      />
    </section>
  );
}
