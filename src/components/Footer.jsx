import React from 'react';
import { ArrowUp } from 'lucide-react';
import { portfolioData } from '../data/portfolioData';

export default function Footer({ visible }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative bg-white dark:bg-[#0D0D0D] border-t border-[#E8E8E3] dark:border-[#222222] py-6 sm:py-8 transition-colors duration-300">
      <a
        href="#home"
        className={`group absolute bottom-full left-1/2 mb-4 inline-flex h-11 -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-portfolio-primary px-4 text-xs font-semibold text-white shadow-lg dark:bg-white dark:text-portfolio-primary motion-safe:transition-all motion-safe:duration-300 focus-visible:opacity-100 ${visible ? 'opacity-100' : 'pointer-events-none translate-y-2 opacity-0'}`}
      >
        <ArrowUp size={16} className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-1" />
        Back to top
      </a>
      <div className="section-container flex items-center justify-center text-center">
        <p className="text-xs text-[#555555] dark:text-[#888888] leading-relaxed">
          Designed & Built by <span className="font-semibold text-[#111111] dark:text-[#EDEDED]">{portfolioData.personal.name}</span> © {currentYear}
        </p>
      </div>
    </footer>
  );
}
