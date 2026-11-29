import { useEffect, useRef, useState } from 'react';

export const UNICORN_PROJECT_ID = 'FrPsqhXeiEPAdlAy68Jx';
const UNICORN_SDK_URL =
  'https://cdn.jsdelivr.net/gh/hiunicornstudio/unicornstudio.js@v2.6.1/dist/unicornStudio.umd.js';

function checkWebGLSupport() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') ||
          canvas.getContext('webgl') ||
          canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

function checkReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function loadUnicornSdk() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('Window not available'));
      return;
    }

    if (window.UnicornStudio && typeof window.UnicornStudio.init === 'function') {
      resolve(window.UnicornStudio);
      return;
    }

    const existingScript = document.querySelector(`script[src="${UNICORN_SDK_URL}"]`);
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(window.UnicornStudio), {
        once: true
      });
      existingScript.addEventListener(
        'error',
        () => reject(new Error('No se pudo cargar el SDK de Unicorn Studio')),
        { once: true }
      );
      return;
    }

    window.UnicornStudio = window.UnicornStudio || { isInitialized: false };
    const script = document.createElement('script');
    script.src = UNICORN_SDK_URL;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(window.UnicornStudio);
    script.onerror = () => reject(new Error('No se pudo cargar el SDK de Unicorn Studio'));
    (document.head || document.body).appendChild(script);
  });
}

export default function HeroScene({
  projectId = UNICORN_PROJECT_ID,
  className = ''
}) {
  const containerRef = useRef(null);
  const [shouldLoadWebGL, setShouldLoadWebGL] = useState(false);
  const [sdkReady, setSdkReady] = useState(false);
  const [fallbackOnly, setFallbackOnly] = useState(() => {
    return checkReducedMotion() || !checkWebGLSupport();
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = (event) => {
      setFallbackOnly(event.matches || !checkWebGLSupport());
    };

    mediaQuery.addEventListener('change', handleMotionChange);
    return () => {
      mediaQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  useEffect(() => {
    if (fallbackOnly) return undefined;

    const targetEl =
      document.getElementById('mr-rabbit-hero-scene') || containerRef.current;
    if (!targetEl) return undefined;

    let idleCallbackId = null;
    let timeoutId = null;

    const scheduleLazyLoad = () => {
      if (typeof window.requestIdleCallback === 'function') {
        idleCallbackId = window.requestIdleCallback(
          () => setShouldLoadWebGL(true),
          { timeout: 1200 }
        );
      } else {
        timeoutId = window.setTimeout(() => setShouldLoadWebGL(true), 150);
      }
    };

    if (typeof window.IntersectionObserver !== 'function') {
      scheduleLazyLoad();
      return () => {
        if (idleCallbackId && typeof window.cancelIdleCallback === 'function') {
          window.cancelIdleCallback(idleCallbackId);
        }
        if (timeoutId) window.clearTimeout(timeoutId);
      };
    }

    const observer = new window.IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry && entry.isIntersecting) {
          scheduleLazyLoad();
          observer.disconnect();
        }
      },
      { rootMargin: '120px 0px', threshold: 0.05 }
    );

    observer.observe(targetEl);

    return () => {
      observer.disconnect();
      if (idleCallbackId && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleCallbackId);
      }
      if (timeoutId) window.clearTimeout(timeoutId);
    };
  }, [fallbackOnly]);

  useEffect(() => {
    if (!shouldLoadWebGL || fallbackOnly) return undefined;

    let cancelled = false;

    loadUnicornSdk()
      .then((unicorn) => {
        if (cancelled) return;
        if (unicorn && typeof unicorn.init === 'function') {
          Promise.resolve(unicorn.init())
            .then(() => {
              if (!cancelled) setSdkReady(true);
            })
            .catch(() => {
              if (!cancelled) setFallbackOnly(true);
            });
        }
      })
      .catch(() => {
        if (!cancelled) setFallbackOnly(true);
      });

    return () => {
      cancelled = true;
    };
  }, [shouldLoadWebGL, fallbackOnly, projectId]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none relative h-full w-full overflow-hidden bg-[#faf7fc] select-none ${className}`}
      style={{
        background:
          'radial-gradient(circle at 82% 20%, rgba(192, 132, 252, 0.22) 0%, transparent 48%), radial-gradient(circle at 18% 76%, rgba(16, 185, 129, 0.14) 0%, transparent 52%), linear-gradient(135deg, #ffffff 0%, #faf7fc 55%, #f3e8ff 100%)'
      }}
    >
      {/* Capa ambiental luminosa con ondas fluidas translúcidas y partículas botánicas suaves */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg
          viewBox="0 0 800 600"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id="mr-light-wave-purple" x1="0%" y1="15%" x2="100%" y2="85%">
              <stop offset="0%" stopColor="#8e22bb" stopOpacity="0.14" />
              <stop offset="52%" stopColor="#c084fc" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#faf7fc" stopOpacity="0.04" />
            </linearGradient>
            <linearGradient id="mr-light-wave-botanical" x1="0%" y1="75%" x2="100%" y2="20%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.16" />
              <stop offset="58%" stopColor="#c084fc" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#8e22bb" stopOpacity="0.08" />
            </linearGradient>
            <radialGradient id="mr-light-spore-lavender" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#8e22bb" stopOpacity="0.32" />
              <stop offset="55%" stopColor="#c084fc" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#c084fc" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="mr-light-spore-emerald" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.34" />
              <stop offset="55%" stopColor="#10b981" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </radialGradient>
          </defs>

          <path
            d="M-60 300 C 140 190, 320 370, 520 250 C 660 165, 760 220, 860 190 L 860 620 L -60 620 Z"
            fill="url(#mr-light-wave-purple)"
          />
          <path
            d="M-60 385 C 160 465, 350 245, 580 335 C 700 380, 780 325, 860 345 L 860 620 L -60 620 Z"
            fill="url(#mr-light-wave-botanical)"
          />
          <path
            d="M-40 220 C 180 130, 370 300, 610 185 C 710 135, 790 165, 850 155"
            stroke="#8e22bb"
            strokeOpacity="0.22"
            strokeWidth="2.5"
          />
          <path
            d="M-40 350 C 190 415, 390 230, 630 310 C 730 345, 795 305, 850 315"
            stroke="#10b981"
            strokeOpacity="0.26"
            strokeWidth="2"
          />

          {/* Partículas botánicas translúcidas sobre fondo claro */}
          <circle cx="135" cy="130" r="24" fill="url(#mr-light-spore-lavender)" />
          <circle cx="275" cy="215" r="18" fill="url(#mr-light-spore-emerald)" />
          <circle cx="475" cy="120" r="28" fill="url(#mr-light-spore-lavender)" />
          <circle cx="645" cy="195" r="20" fill="url(#mr-light-spore-emerald)" />
          <circle cx="560" cy="350" r="24" fill="url(#mr-light-spore-lavender)" />
          <circle cx="205" cy="385" r="18" fill="url(#mr-light-spore-emerald)" />
          <circle cx="695" cy="110" r="16" fill="url(#mr-light-spore-lavender)" />
        </svg>
      </div>

      {/* Lienzo WebGL de Unicorn Studio en modo translúcido suave para no oscurecer el producto */}
      {!fallbackOnly && shouldLoadWebGL && (
        <div
          data-us-project={projectId}
          data-us-scale="1"
          data-us-dpi="1.5"
          data-us-lazyload="true"
          data-us-production="true"
          data-scene-ready={sdkReady ? 'true' : 'false'}
          className={`relative z-[1] h-full w-full mix-blend-screen transition-opacity duration-700 ${
            sdkReady ? 'opacity-20' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}
