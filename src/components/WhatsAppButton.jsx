import { useLocation } from 'react-router-dom';
import { MessageCircleIcon } from 'lucide-react';

const WHATSAPP_URL =
  'https://wa.me/526142328935?text=Hola%20MR.%20RABBIT%2C%20tengo%20una%20duda%20sobre%20sus%20productos.';

function WhatsAppButton() {
  const location = useLocation();

  // Solo se muestra en las vistas públicas (discreto en la esquina inferior derecha)
  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Dudas por WhatsApp"
      title="¿Tienes dudas? Escríbenos por WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-emerald-600/20 bg-emerald-600 px-4 py-3 text-xs font-semibold text-white shadow-lg shadow-emerald-950/15 transition-all hover:-translate-y-0.5 hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 no-underline"
    >
      <MessageCircleIcon className="size-4 shrink-0" />
      <span className="hidden sm:inline">Dudas por WhatsApp</span>
    </a>
  );
}

export default WhatsAppButton;
