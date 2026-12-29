import React, { useState, useEffect } from 'react';
import { Award, Briefcase, Code2, Folder, Home, Mail, ChevronDown, User } from 'lucide-react';

const sections = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'projects', label: 'Projects', icon: Folder },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'skills', label: 'Tech Stack', icon: Code2 },
  { id: 'certifications', label: 'Certifications', icon: Award },
  { id: 'about', label: 'About Me', icon: User },
  { id: 'contact', label: 'Contact', icon: Mail },
];

const compactLayout = window.matchMedia('(width < 768px), (height < 380px)');

export default function SideDots() {
  const [compact, setCompact] = useState(compactLayout.matches);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const handleScroll = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
        setActiveSection(sections[sections.length - 1].id);
        return;
      }

      const scrollPosition = window.scrollY + window.innerHeight / 3;

      for (let i = sections.length - 1; i >= 0; i--) {
        const sectionEl = document.getElementById(sections[i].id);
        if (sectionEl) {
          const top = sectionEl.offsetTop;
          if (scrollPosition >= top) {
            setActiveSection(sections[i].id);
            break;
          }
        }
      }
    };

    const updateLayout = () => setCompact(compactLayout.matches);
    compactLayout.addEventListener('change', updateLayout);
    window.addEventListener('resize', handleScroll);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      compactLayout.removeEventListener('change', updateLayout);
      window.removeEventListener('resize', handleScroll);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const navigate = (id) => document.getElementById(id)?.scrollIntoView();

  if (compact) {
    const current = sections.find(section => section.id === activeSection);
    const CurrentIcon = current.icon;
    return (
      <nav aria-label="Section navigation" className="fixed left-3.5 top-3.5 z-40">
        <button
          type="button"
          aria-label="Sections"
          title={`Sections ? ${current.label}`}
          popovertarget="section-menu"
          className="section-switcher flex h-11 items-center gap-1.5 rounded-full px-2 min-[360px]:gap-2 min-[360px]:px-3 border border-portfolio-border bg-white shadow-md dark:border-neutral-700 dark:bg-neutral-900"
        >
          <CurrentIcon size={16} aria-hidden="true" />
          <span aria-hidden="true" className="flex items-center gap-[2px]">
            {sections.map(({ id }) => (
              <span
                key={id}
                className={`w-[3px] rounded-full bg-current motion-safe:transition-all ${id === activeSection ? 'h-3' : 'h-[3px] opacity-35'}`}
              />
            ))}
          </span>
          <ChevronDown size={12} aria-hidden="true" className="motion-safe:transition-transform" />
        </button>
        <div
          id="section-menu"
          popover="auto"
          className="section-menu fixed m-0 w-52 overflow-y-auto overscroll-contain rounded-2xl border border-portfolio-border bg-white p-1.5 text-inherit shadow-xl dark:border-neutral-700 dark:bg-neutral-900"
        >
          {sections.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              popovertarget="section-menu"
              popovertargetaction="hide"
              onClick={() => navigate(id)}
              aria-current={activeSection === id ? 'location' : undefined}
              className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium hover:bg-neutral-100 dark:hover:bg-neutral-800 aria-[current=location]:bg-portfolio-primary aria-[current=location]:text-white dark:aria-[current=location]:bg-white dark:aria-[current=location]:text-black"
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>
      </nav>
    );
  }

  return (
    <nav
      aria-label="Section navigation"
      className="section-nav fixed top-1/2 -translate-y-1/2 z-30 flex flex-col"
    >
      {sections.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => navigate(id)}
          aria-label={`Scroll to ${label}`}
          aria-current={activeSection === id ? 'location' : undefined}
          className="relative grid w-11 h-[clamp(44px,5vh,52px)] place-items-center focus-visible:outline-offset-[-3px]"
        >
          <span className="section-marker">
            <Icon size={15} aria-hidden="true" />
          </span>
          <span aria-hidden="true" className="section-label">
            <span className="rounded-full bg-portfolio-primary dark:bg-white text-white dark:text-portfolio-primary px-3 py-1.5 text-xs font-semibold shadow-md">
              {label}
            </span>
          </span>
        </button>
      ))}
    </nav>
  );
}
