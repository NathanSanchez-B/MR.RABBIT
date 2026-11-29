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

export default function HeroScene({ projectId = UNICORN_PROJECT_ID }) {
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
      aria-label="Composición visual orgánica de nutrición botánica MR. RABBIT"
      role="img"
      className="relative h-full w-full overflow-hidden bg-[#1e0b2b] select-none"
      style={{
        background:
          'radial-gradient(circle at 78% 22%, rgba(192, 132, 252, 0.28) 0%, transparent 45%), radial-gradient(circle at 22% 68%, rgba(16, 185, 129, 0.22) 0%, transparent 52%), linear-gradient(135deg, #1e0b2b 0%, #3b1054 52%, #8e22bb 100%)'
      }}
    >
      {/* Fallback estático orgánico en degradado #1e0b2b / #8e22bb con acentos #c084fc y #10b981 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <svg
          viewBox="0 0 800 600"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full opacity-90"
        >
          <defs>
            <linearGradient id="mr-wave-purple" x1="0%" y1="20%" x2="100%" y2="80%">
              <stop offset="0%" stopColor="#8e22bb" stopOpacity="0.75" />
              <stop offset="55%" stopColor="#c084fc" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#1e0b2b" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id="mr-wave-botanical" x1="0%" y1="70%" x2="100%" y2="25%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.42" />
              <stop offset="60%" stopColor="#8e22bb" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#c084fc" stopOpacity="0.2" />
            </linearGradient>
            <radialGradient id="mr-spore-lavender" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#c084fc" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#c084fc" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="mr-spore-emerald" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </radialGradient>
          </defs>

          <path
            d="M-60 320 C 140 210, 320 390, 520 270 C 660 185, 760 240, 860 210 L 860 620 L -60 620 Z"
            fill="url(#mr-wave-purple)"
          />
          <path
            d="M-60 390 C 160 470, 350 250, 580 340 C 700 385, 780 330, 860 350 L 860 620 L -60 620 Z"
            fill="url(#mr-wave-botanical)"
          />
          <path
            d="M-40 230 C 180 140, 370 310, 610 195 C 710 145, 790 175, 850 165"
            stroke="#c084fc"
            strokeOpacity="0.5"
            strokeWidth="3"
          />
          <path
            d="M-40 355 C 190 420, 390 235, 630 315 C 730 350, 795 310, 850 320"
            stroke="#10b981"
            strokeOpacity="0.45"
            strokeWidth="2.5"
          />

          {/* Partículas botánicas suaves */}
          <circle cx="150" cy="145" r="18" fill="url(#mr-spore-lavender)" />
          <circle cx="285" cy="230" r="14" fill="url(#mr-spore-emerald)" />
          <circle cx="465" cy="135" r="22" fill="url(#mr-spore-lavender)" />
          <circle cx="625" cy="215" r="16" fill="url(#mr-spore-emerald)" />
          <circle cx="540" cy="340" r="20" fill="url(#mr-spore-lavender)" />
          <circle cx="215" cy="375" r="15" fill="url(#mr-spore-emerald)" />
          <circle cx="685" cy="120" r="12" fill="url(#mr-spore-lavender)" />
        </svg>
      </div>

      {/* Lienzo WebGL de Unicorn Studio cargado de forma diferida */}
      {!fallbackOnly && shouldLoadWebGL && (
        <div
          data-us-project={projectId}
          data-us-scale="1"
          data-us-dpi="1.5"
          data-us-lazyload="true"
          data-us-production="true"
          data-scene-ready={sdkReady ? 'true' : 'false'}
          className={`relative z-[1] h-full w-full transition-opacity duration-700 ${
            sdkReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}
