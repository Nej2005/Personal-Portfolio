import React, { useEffect, useRef, useState } from 'react';

export default function ScrollReveal({
  children,
  animation = 'fade-up',
  delay = 0,
  duration = 700,
  threshold = 0.08,
  once = false,
  className = '',
  innerClassName = '',
  style = {},
  ...props
}) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const scrollDirectionRef = useRef('down');
  const lastScrollY = useRef(0);
  const prefersReducedMotion = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    prefersReducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion.current) {
      setIsVisible(true);
      return;
    }

    const handleScrollDir = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY < lastScrollY.current - 5) {
        scrollDirectionRef.current = 'up';
      } else if (currentScrollY > lastScrollY.current + 5) {
        scrollDirectionRef.current = 'down';
      }
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScrollDir, { passive: true });
    return () => window.removeEventListener('scroll', handleScrollDir);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (prefersReducedMotion.current || !('IntersectionObserver' in window)) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const minHeight = Math.min(120, entry.boundingClientRect.height * threshold);
          if (entry.intersectionRatio >= threshold || entry.intersectionRect.height >= minHeight) {
            setIsVisible(true);
            if (once) {
              observer.unobserve(entry.target);
            }
          }
        } else if (!once) {
          setIsVisible(false);
        }
      },
      {
        threshold: [0, threshold],
        rootMargin: '0px 0px -24px 0px',
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, [threshold, once]);

  const getAnimationStyles = () => {
    if (prefersReducedMotion.current || isVisible) {
      return {
        opacity: 1,
        transform: 'translate3d(0, 0, 0) scale(1)',
        filter: 'blur(0px)',
        transition: prefersReducedMotion.current
          ? 'none'
          : `opacity ${duration}ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, transform ${duration}ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, filter ${duration}ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
      };
    }

    let initialTransform = 'translate3d(0, 24px, 0)';
    if (scrollDirectionRef.current === 'up' && animation === 'fade-up') {
      initialTransform = 'translate3d(0, -24px, 0)';
    } else if (animation === 'fade-down') {
      initialTransform = 'translate3d(0, -24px, 0)';
    } else if (animation === 'slide-right') {
      initialTransform = 'translate3d(-32px, 0, 0)';
    } else if (animation === 'slide-left') {
      initialTransform = 'translate3d(32px, 0, 0)';
    } else if (animation === 'scale-up') {
      initialTransform = 'scale(0.94) translate3d(0, 16px, 0)';
    } else if (animation === 'fade-in') {
      initialTransform = 'translate3d(0, 0, 0)';
    }

    return {
      opacity: 0,
      transform: initialTransform,
      filter: 'blur(3px)',
      transition: 'opacity 250ms ease-out 0ms, transform 250ms ease-out 0ms, filter 250ms ease-out 0ms',
      willChange: 'opacity, transform, filter',
    };
  };

  return (
    <div
      ref={ref}
      style={style}
      className={className}
      {...props}
    >
      <div
        style={getAnimationStyles()}
        className={innerClassName}
      >
        {children}
      </div>
    </div>
  );
}
