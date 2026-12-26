import { useEffect } from 'react';

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Adds the "in" class to [data-reveal] elements as they scroll into view.
// Without IntersectionObserver, or when the visitor prefers reduced motion,
// the "motion" class is never added and everything stays fully visible.
export function useReveal() {
  useEffect(() => {
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      document.documentElement.classList.remove('motion');
      return undefined;
    }
    document.documentElement.classList.add('motion');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    document.querySelectorAll('[data-reveal]').forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);
}

// Writes the scroll progress of an element (0 when it enters the bottom of the screen,
// 1 when its middle reaches the upper third) to the CSS variable --p on that element.
// With reduced motion the value stays at 1, so the content is simply shown in full.
export function useScrollProgress(ref) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    if (prefersReducedMotion()) { element.style.setProperty('--p', '1'); return undefined; }
    let frame = 0;
    const update = () => {
      frame = 0;
      const box = element.getBoundingClientRect();
      const start = window.innerHeight;
      const end = window.innerHeight * 0.33 - box.height / 2;
      const progress = Math.min(1, Math.max(0, (start - box.top) / (start - end)));
      element.style.setProperty('--p', progress.toFixed(3));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [ref]);
}
