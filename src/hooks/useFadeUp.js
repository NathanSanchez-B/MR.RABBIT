import { useEffect } from 'react';

/**
 * Observa los elementos con atributo [data-fade-up] dentro de la página actual
 * y activa la clase .is-visible una sola vez por bloque cuando entran al viewport.
 * Respeta automáticamente prefers-reduced-motion: reduce.
 */
export function useFadeUp(dependency = null) {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return undefined;
    }

    const targets = Array.from(
      document.querySelectorAll('[data-fade-up]:not(.is-visible)')
    );
    if (targets.length === 0) {
      return undefined;
    }

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof window.IntersectionObserver !== 'function') {
      targets.forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }

    const observer = new window.IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -32px 0px',
        threshold: 0.08
      }
    );

    targets.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
    };
  }, [dependency]);
}

export default useFadeUp;
