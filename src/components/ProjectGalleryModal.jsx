import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronLeft, ChevronRight, Images } from 'lucide-react';

export default function ProjectGalleryModal({ project, onClose }) {
  const gallery = project?.gallery || [];
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    setActiveIdx(0);
  }, [project]);

  useEffect(() => {
    if (!project || gallery.length === 0) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        setActiveIdx((prev) => (prev === 0 ? gallery.length - 1 : prev - 1));
      } else if (e.key === 'ArrowRight') {
        setActiveIdx((prev) => (prev === gallery.length - 1 ? 0 : prev + 1));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, gallery.length, onClose]);

  if (!project || gallery.length === 0 || typeof document === 'undefined') return null;

  const currentItem = gallery[activeIdx] || gallery[0];
  const hasMultiple = gallery.length > 1;

  const handlePrev = (e) => {
    e.stopPropagation();
    setActiveIdx((prev) => (prev === 0 ? gallery.length - 1 : prev - 1));
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setActiveIdx((prev) => (prev === gallery.length - 1 ? 0 : prev + 1));
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} screenshots`}
    >
      <div
        className="bg-white dark:bg-[#141414] rounded-xl max-w-5xl w-full max-h-[92vh] border border-[#E8E8E3] dark:border-[#2C2C2C] shadow-2xl overflow-hidden animate-scaleUp flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-3.5 sm:p-5 border-b border-[#E8E8E3] dark:border-[#262626] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#F7F7F3] dark:bg-[#222222] border border-[#E8E8E3] dark:border-[#333333] flex items-center justify-center text-[#111111] dark:text-white shrink-0">
              <Images className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-[#111111] dark:text-white leading-tight truncate">
                {project.title}
              </h3>
              <p className="text-[11px] sm:text-xs text-[#666666] dark:text-[#999999] mt-0.5 truncate">
                {currentItem.title}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-xs font-mono text-[#777777] dark:text-[#999999] px-2 py-0.5 rounded-full bg-[#F7F7F3] dark:bg-[#1E1E1E] border border-[#E8E8E3] dark:border-[#2E2E2E]">
              {activeIdx + 1} / {gallery.length}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#666666] dark:text-[#999999] hover:text-black dark:hover:text-white hover:bg-[#F2F2EC] dark:hover:bg-[#222222] transition-colors cursor-pointer"
              aria-label="Close gallery"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Stage */}
        <div className="relative p-3 sm:p-5 bg-[#F9F9F6] dark:bg-[#0E0E0E] flex items-center justify-center overflow-hidden min-h-[240px]">
          <img
            key={currentItem.src}
            src={currentItem.src}
            alt={`${project.title} — ${currentItem.title}`}
            className="max-h-[55vh] sm:max-h-[60vh] w-auto max-w-full rounded-lg shadow-md border border-[#E8E8E3] dark:border-[#2A2A2A] object-contain animate-fadeIn bg-white"
          />

          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous screenshot"
                className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 dark:bg-[#202020]/95 text-[#111111] dark:text-white shadow-lg border border-[#E8E8E3] dark:border-[#333333] flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer z-20"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next screenshot"
                className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 dark:bg-[#202020]/95 text-[#111111] dark:text-white shadow-lg border border-[#E8E8E3] dark:border-[#333333] flex items-center justify-center transition-all hover:scale-110 active:scale-95 cursor-pointer z-20"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {/* Caption & Thumbnail Strip */}
        <div className="p-3.5 sm:p-4 border-t border-[#E8E8E3] dark:border-[#262626] bg-white dark:bg-[#141414] space-y-3">
          {currentItem.caption && (
            <p className="text-xs sm:text-sm text-[#555555] dark:text-[#B0B0B0] leading-relaxed text-center">
              {currentItem.caption}
            </p>
          )}

          {hasMultiple && (
            <div className="flex items-center justify-center gap-2 sm:gap-2.5 overflow-x-auto pb-1">
              {gallery.map((item, idx) => {
                const isSelected = idx === activeIdx;
                return (
                  <button
                    key={item.src}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    aria-label={`View ${item.title}`}
                    aria-current={isSelected ? 'true' : undefined}
                    className={`relative shrink-0 w-20 h-12 sm:w-24 sm:h-14 rounded-lg overflow-hidden border-2 transition-all duration-200 cursor-pointer bg-white ${
                      isSelected
                        ? 'border-[#111111] dark:border-white ring-2 ring-[#111111]/15 dark:ring-white/20 opacity-100 scale-105'
                        : 'border-[#E8E8E3] dark:border-[#2C2C2C] opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={item.src}
                      alt={item.title}
                      className="w-full h-full object-cover object-top"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
