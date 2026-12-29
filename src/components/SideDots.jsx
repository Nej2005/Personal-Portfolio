import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';

const sections = [
  { id: 'home', label: 'Home' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Tech Stack' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'about', label: 'About Me' },
  { id: 'contact', label: 'Contact' },
];

export default function SideDots() {
  const [activeSection, setActiveSection] = useState('home');
  const [hoveredId, setHoveredId] = useState(null);
  const [pillY, setPillY] = useState(null);
  const [mounted, setMounted] = useState(false);
  const buttonRefs = useRef([]);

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

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const targetId = hoveredId || activeSection;
  const targetIndex = Math.max(
    0,
    sections.findIndex((s) => s.id === targetId)
  );
  const targetSection = sections[targetIndex];
  const isTargetActive = targetSection.id === activeSection;

  useLayoutEffect(() => {
    const updatePillPosition = () => {
      const btn = buttonRefs.current[targetIndex];
      if (!btn) return;
      setPillY(btn.offsetTop + btn.offsetHeight / 2);
    };

    updatePillPosition();
    window.addEventListener('resize', updatePillPosition);
    return () => window.removeEventListener('resize', updatePillPosition);
  }, [targetIndex]);

  useEffect(() => {
    if (pillY === null || mounted) return;
    const rafId = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(rafId);
  }, [pillY, mounted]);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav 
      aria-label="Section navigation"
      className="hidden md:flex fixed left-1.5 lg:left-3 min-[1344px]:left-5 top-1/2 -translate-y-1/2 z-30 flex-col items-center gap-1 p-1 min-[1344px]:p-2 rounded-full bg-white/80 dark:bg-[#181818]/80 backdrop-blur-md border border-[#E8E8E3] dark:border-[#2C2C2C] shadow-sm transition-all duration-300"
    >
      {sections.map((section, idx) => {
        const isActive = activeSection === section.id;
        return (
          <button
            key={section.id}
            ref={(el) => {
              buttonRefs.current[idx] = el;
            }}
            onClick={() => scrollTo(section.id)}
            onMouseEnter={() => setHoveredId(section.id)}
            onMouseLeave={() => setHoveredId(null)}
            onFocus={() => setHoveredId(section.id)}
            onBlur={() => setHoveredId(null)}
            aria-label={`Scroll to ${section.label}`}
            aria-current={isActive ? 'location' : undefined}
            className="group relative flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 focus:outline-none focus-visible:ring-1 focus-visible:ring-black dark:focus-visible:ring-white rounded-full transition-all duration-200"
          >
            <span className="absolute inset-0 rounded-full bg-neutral-200/50 dark:bg-neutral-800/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none" />

            <span
              className={`block rounded-full transition-all duration-300 ease-out ${
                isActive
                  ? 'h-3.5 sm:h-4 w-1 sm:w-1.5 bg-[#111111] dark:bg-white shadow-xs'
                  : 'h-1.5 w-1.5 bg-neutral-400 dark:bg-neutral-500 group-hover:bg-neutral-800 dark:group-hover:bg-white group-hover:scale-125'
              }`}
            />
          </button>
        );
      })}

      {/* Only pin the label when the gutter can fit it beside the content. */}
      <div
        aria-hidden="true"
        style={{
          transform: `translate3d(${mounted ? 0 : -10}px, ${pillY ?? 0}px, 0) translateY(-50%) scale(${mounted ? 1 : 0.92})`,
          opacity: mounted && pillY !== null ? undefined : 0,
          transition:
            'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease-out, border-color 250ms ease',
        }}
        className={`absolute left-[calc(100%+10px)] top-0 inline-flex items-center text-[10px] sm:text-xs font-semibold tracking-wide text-[#111111] dark:text-white pointer-events-none whitespace-nowrap z-40 bg-white/95 dark:bg-[#181818]/95 px-2.5 py-1 rounded-full border shadow-md backdrop-blur-md will-change-transform ${hoveredId ? 'opacity-100' : 'opacity-0 min-[1600px]:opacity-100'} ${
          isTargetActive
            ? 'border-[#111111]/25 dark:border-white/25'
            : 'border-[#E8E8E3] dark:border-[#2C2C2C]'
        }`}
      >
        <span
          key={targetSection.id}
          className="inline-flex items-center gap-1.5 sidebar-label-pop"
        >
          {isTargetActive && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#111111] dark:bg-white shrink-0" />
          )}
          <span>{targetSection.label}</span>
        </span>
      </div>
    </nav>
  );
}
