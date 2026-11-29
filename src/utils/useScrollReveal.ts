import { useEffect, useRef, useState } from 'react';

/**
 * Progressive-enhancement scroll reveal.
 * Renders fully visible on SSR/initial HTML so crawlers and no-JS readers
 * see everything immediately; only applies subtle fade/lift on client scroll
 * for elements currently below the viewport fold.
 */
export function useScrollReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [enhanced, setEnhanced] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined') return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const rect = el.getBoundingClientRect();
    // Only animate elements that start below the initial viewport
    if (rect.top < window.innerHeight * 0.92) {
      return;
    }

    setEnhanced(true);
    setVisible(false);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return {
    ref,
    className: enhanced ? 'reveal-ready' : undefined,
    'data-visible': visible ? 'true' : 'false',
  };
}
