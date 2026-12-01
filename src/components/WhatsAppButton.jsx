import { useLocation } from 'react-router-dom';
import { MessageCircleIcon } from 'lucide-react';
import { BUSINESS_INFO } from '../data/businessInfo';

const WHATSAPP_URL = `https://wa.me/${BUSINESS_INFO.whatsappDigits}?text=Hola%20MR.%20RABBIT%2C%20tengo%20una%20duda%20sobre%20sus%20productos.`;

function WhatsAppButton() {
  const location = useLocation();
  const pathname = location.pathname;

  // Ocultar en vistas administrativas y flujos de carrito/autenticación/pago para evitar solapamientos
  if (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/carrito') ||
    pathname.startsWith('/login') ||
    pathname.startsWith('/registro') ||
    pathname.startsWith('/pago')
  ) {
    return null;
  }

  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Dudas por WhatsApp"
      title="¿Tienes dudas? Escríbenos por WhatsApp"
      className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 md:bottom-[calc(1.25rem+env(safe-area-inset-bottom))] md:right-5 z-40 inline-flex w-12 h-12 md:w-auto md:h-auto items-center justify-center gap-2 rounded-full border border-emerald-600/20 bg-emerald-600 p-0 md:px-4 md:py-3 text-xs font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 no-underline"
    >
      <MessageCircleIcon className="size-5 md:size-4 shrink-0" />
      <span className="hidden md:inline whitespace-nowrap">Dudas por WhatsApp</span>
    </a>
  );
}

export default WhatsAppButton;
