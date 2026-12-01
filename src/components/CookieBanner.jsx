import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const COOKIE_CONSENT_KEY = 'mr_rabbit_cookie_consent_v1';

function hasStoredConsent() {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(COOKIE_CONSENT_KEY) === 'accepted';
  } catch {
    return false;
  }
}

function CookieBanner() {
  const [accepted, setAccepted] = useState(() => hasStoredConsent());
  const location = useLocation();
  const pathname = location.pathname;

  // No mostrar si ya fue aceptado ni estorbar en administración, carrito o pasarela de pago
  if (
    accepted ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/carrito') ||
    pathname.startsWith('/pago')
  ) {
    return null;
  }

  const handleAccept = () => {
    try {
      window.localStorage.setItem(COOKIE_CONSENT_KEY, 'accepted');
    } catch {
      // Ignorar si el navegador bloquea localStorage
    }
    setAccepted(true);
  };

  return (
    <aside
      role="region"
      aria-label="Aviso de cookies y almacenamiento local"
      className="fixed bottom-[calc(0.75rem+env(safe-area-inset-bottom))] left-3 right-[4.75rem] sm:bottom-[calc(1.25rem+env(safe-area-inset-bottom))] sm:left-5 sm:right-auto sm:w-[360px] z-40 rounded-2xl border border-zinc-200/90 bg-white/95 backdrop-blur-md p-3.5 shadow-lg"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] sm:text-xs leading-snug text-zinc-600 m-0">
          Usamos almacenamiento local y cookies esenciales/analíticas para tu carrito y sesión.{' '}
          <Link
            to="/aviso-de-privacidad"
            className="font-bold text-[#8e22bb] hover:underline whitespace-nowrap"
          >
            Aviso de Privacidad
          </Link>
          .
        </p>

        <Button
          type="button"
          size="sm"
          onClick={handleAccept}
          className="h-8 shrink-0 rounded-full bg-[#1e082b] hover:bg-[#8e22bb] text-white text-xs font-bold px-3.5"
        >
          Aceptar
        </Button>
      </div>
    </aside>
  );
}

export default CookieBanner;
