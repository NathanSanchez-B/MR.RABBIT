import { Link, useLocation } from 'react-router-dom';
import { MapPinIcon } from 'lucide-react';
import { BUSINESS_INFO } from '../data/businessInfo';
import logo from '../assets/Logo.png';

const WHATSAPP_URL = `https://wa.me/${BUSINESS_INFO.whatsappDigits}?text=Hola%20MR.%20RABBIT%2C%20tengo%20una%20duda%20con%20mi%20pedido.`;
const INSTAGRAM_URL = 'https://www.instagram.com/mr.rabbit.mx?igsh=NDh0czM1cGZvMzR5';
const FACEBOOK_URL = 'https://www.facebook.com/MR.RABBITCUU/?locale=es_LA';

function Footer() {
  const location = useLocation();
  const currentYear = new Date().getFullYear();

  // Solo se muestra en las vistas públicas
  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <footer className="bg-neutral-950 text-zinc-300 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-9 md:grid-cols-3">
          {/* Columna 1: Logo + descripción corta + ubicación */}
          <div className="space-y-3.5">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-white no-underline"
            >
              <img
                src={logo}
                alt="MR. RABBIT Logo"
                className="h-10 w-auto shrink-0 object-contain"
              />
              <div>
                <span className="block text-base font-black tracking-tight text-white leading-none">
                  MR. RABBIT
                </span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#c084fc]">
                  Nutrición Especializada
                </span>
              </div>
            </Link>

            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-sm m-0">
              Alimentación botánica formulada con ingredientes naturales, henos frescos de corte
              selecto y paquetes configurables con envío gratis.
            </p>

            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <MapPinIcon className="size-4 text-[#c084fc] shrink-0" />
              <span>Chihuahua, Chih. · Envíos a todo México</span>
            </div>
          </div>

          {/* Columna 2: Enlaces esenciales */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white m-0">
              Navegación
            </h4>
            <ul className="space-y-2 text-sm list-none p-0 m-0">
              <li>
                <Link
                  to="/catalogo"
                  className="text-zinc-400 hover:text-white no-underline transition-colors"
                >
                  Catálogo
                </Link>
              </li>
              <li>
                <Link
                  to="/catalogo?categoria=paquetes"
                  className="text-zinc-400 hover:text-white no-underline transition-colors"
                >
                  Paquetes
                </Link>
              </li>
              <li>
                <Link
                  to="/quienes-somos"
                  className="text-zinc-400 hover:text-white no-underline transition-colors"
                >
                  Quiénes somos
                </Link>
              </li>
              <li>
                <Link
                  to="/cuidados"
                  className="text-zinc-400 hover:text-white no-underline transition-colors"
                >
                  Cuidado de Conejos
                </Link>
              </li>
              <li>
                <Link
                  to="/mayoreo"
                  className="text-zinc-400 hover:text-white no-underline transition-colors"
                >
                  Proveedores / Mayoreo
                </Link>
              </li>
            </ul>
          </div>

          {/* Columna 3: Redes Sociales y Contacto con logos oficiales SVG */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white m-0">
              Redes Sociales y Contacto
            </h4>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed m-0">
              Atención directa para pedidos, dudas nutricionales y distribución mayorista.
            </p>

            <div className="flex items-center gap-3 pt-1">
              {/* WhatsApp SVG oficial */}
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp MR. RABBIT"
                title="WhatsApp (+52 614 232 8935)"
                className="inline-flex size-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:border-[#25D366] hover:bg-[#25D366]/15 hover:text-[#25D366] transition-colors no-underline"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  className="size-5"
                >
                  <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.95L0 24l6.33-1.66a11.87 11.87 0 0 0 5.73 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42ZM12.07 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.76.98 1-3.66-.24-.38a9.85 9.85 0 0 1-1.51-5.25c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.45-4.44 9.89-9.89 9.89Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
                </svg>
              </a>

              {/* Instagram SVG oficial */}
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram MR. RABBIT"
                title="Instagram"
                className="inline-flex size-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:border-[#E1306C] hover:bg-[#E1306C]/15 hover:text-[#E1306C] transition-colors no-underline"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  className="size-5"
                >
                  <path d="M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85 0 3.2-.01 3.58-.07 4.85-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.64.07-4.85.07-3.2 0-3.58-.01-4.85-.07-3.26-.15-4.77-1.7-4.92-4.92-.06-1.27-.07-1.64-.07-4.85 0-3.2.01-3.58.07-4.85.15-3.23 1.67-4.77 4.92-4.92 1.27-.06 1.65-.07 4.85-.07ZM12 0C8.74 0 8.33.01 7.05.07 2.7.27.27 2.7.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.36 2.62 6.78 6.98 6.98 1.28.06 1.69.07 4.95.07s3.67-.01 4.95-.07c4.35-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.2-4.35-2.62-6.78-6.98-6.98C15.67.01 15.26 0 12 0Zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.4-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88Z" />
                </svg>
              </a>

              {/* Facebook SVG oficial */}
              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook MR. RABBIT"
                title="Facebook"
                className="inline-flex size-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:border-[#1877F2] hover:bg-[#1877F2]/15 hover:text-[#1877F2] transition-colors no-underline"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  className="size-5"
                >
                  <path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.41 0 12.07c0 6.02 4.39 11.02 10.13 11.93v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.88v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.09 24 18.09 24 12.07Z" />
                </svg>
              </a>
            </div>

            <div className="space-y-1 text-xs text-zinc-500">
              <p className="m-0">WhatsApp directo: {BUSINESS_INFO.whatsappPhone}</p>
              <p className="m-0">
                Correo:{' '}
                <a
                  href={`mailto:${BUSINESS_INFO.supportEmail}`}
                  className="text-zinc-400 hover:text-white no-underline transition-colors"
                >
                  {BUSINESS_INFO.supportEmail}
                </a>
              </p>
              <p className="m-0">{BUSINESS_INFO.pickupHours}</p>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 space-y-4 text-xs text-zinc-500">
          <nav
            aria-label="Enlaces legales"
            className="flex flex-wrap items-center justify-center sm:justify-between gap-x-5 gap-y-2"
          >
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-5 gap-y-2">
              <Link
                to="/aviso-de-privacidad"
                className="text-zinc-400 hover:text-white no-underline transition-colors"
              >
                Aviso de Privacidad
              </Link>
              <Link
                to="/terminos-y-condiciones"
                className="text-zinc-400 hover:text-white no-underline transition-colors"
              >
                Términos y Condiciones
              </Link>
              <Link
                to="/politica-de-envios"
                className="text-zinc-400 hover:text-white no-underline transition-colors"
              >
                Política de Envíos
              </Link>
              <Link
                to="/politica-de-devoluciones"
                className="text-zinc-400 hover:text-white no-underline transition-colors"
              >
                Política de Devoluciones
              </Link>
            </div>
            <span className="text-zinc-500">
              Precios en MXN con IVA incluido · Pagos protegidos con MercadoPago
            </span>
          </nav>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-zinc-500">
            <p className="m-0">
              &copy; {currentYear} {BUSINESS_INFO.brandName}. Todos los derechos reservados.
            </p>
            <span>{BUSINESS_INFO.legalName}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
