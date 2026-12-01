import { Link, useLocation } from 'react-router-dom';
import {
  MapPinIcon,
  MessageCircleIcon,
  ShieldCheckIcon,
  HeartHandshakeIcon
} from 'lucide-react';
import logo from '../assets/logo.png';

const WHATSAPP_URL =
  'https://wa.me/526142328935?text=Hola%20MR.%20RABBIT%2C%20tengo%20una%20duda%20con%20mi%20pedido.';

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
        {/* 3 columnas limpias apiladas en móvil */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {/* Columna 1: Identidad de Marca (logo integrado sin recuadro) */}
          <div className="space-y-4">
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
              Alimentación formulada con botánicos naturales (caléndula, rosa de castilla y
              manzanilla), henos selectos y paquetes configurables con envío gratis para conejos y
              cuyos.
            </p>

            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <MapPinIcon className="size-4 text-[#c084fc] shrink-0" />
              <span>Chihuahua, Chih. · Envíos a todo México</span>
            </div>
          </div>

          {/* Columna 2: Tienda, Categorías y Guías */}
          <div className="grid grid-cols-2 gap-6 sm:gap-8">
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white m-0">
                Catálogo
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm list-none p-0 m-0">
                <li>
                  <Link
                    to="/catalogo?categoria=alimento-conejos"
                    className="text-zinc-400 hover:text-white no-underline transition-colors"
                  >
                    Alimento conejos
                  </Link>
                </li>
                <li>
                  <Link
                    to="/catalogo?categoria=alimento-roedores"
                    className="text-zinc-400 hover:text-white no-underline transition-colors"
                  >
                    Alimento roedores
                  </Link>
                </li>
                <li>
                  <Link
                    to="/catalogo?categoria=snacks"
                    className="text-zinc-400 hover:text-white no-underline transition-colors"
                  >
                    Snacks y frutas
                  </Link>
                </li>
                <li>
                  <Link
                    to="/catalogo?categoria=paquetes"
                    className="text-zinc-400 hover:text-white no-underline transition-colors"
                  >
                    Paquetes Envío Gratis
                  </Link>
                </li>
                <li>
                  <Link
                    to="/catalogo?categoria=accesorios"
                    className="text-zinc-400 hover:text-white no-underline transition-colors"
                  >
                    Accesorios
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white m-0">
                Explorar
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm list-none p-0 m-0">
                <li>
                  <Link
                    to="/"
                    className="text-zinc-400 hover:text-white no-underline transition-colors"
                  >
                    Inicio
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
                    to="/cuidados?especie=conejos"
                    className="text-zinc-400 hover:text-white no-underline transition-colors"
                  >
                    Cuidado de Conejos
                  </Link>
                </li>
                <li>
                  <Link
                    to="/cuidados?especie=cuyos"
                    className="text-zinc-400 hover:text-white no-underline transition-colors"
                  >
                    Cuidado de Cuyos
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Columna 3: Contacto Directo y Compromiso Ético */}
          <div className="space-y-4">
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-white m-0">
                Contacto y Redes
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm list-none p-0 m-0">
                <li>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 no-underline font-semibold"
                  >
                    <MessageCircleIcon className="size-4 shrink-0" />
                    WhatsApp (+52 614 232 8935)
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.instagram.com/mr.rabbit.mx?igsh=NDh0czM1cGZvMzR5"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-zinc-400 hover:text-white no-underline transition-colors"
                  >
                    Instagram @mr.rabbit.mx
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.facebook.com/MR.RABBITCUU/?locale=es_LA"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-zinc-400 hover:text-white no-underline transition-colors"
                  >
                    Facebook MR. RABBIT CUU
                  </a>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 space-y-2 text-xs text-zinc-400">
              <div className="flex items-center gap-2 font-bold text-white">
                <HeartHandshakeIcon className="size-4 text-[#c084fc] shrink-0" />
                <span>Bienestar y Ética Animal</span>
              </div>
              <p className="m-0 leading-relaxed">
                No comercializamos animales vivos. Todos nuestros pagos están protegidos con
                MercadoPago.
              </p>
              <div className="pt-1.5 border-t border-white/10 flex items-center gap-2 text-zinc-300">
                <ShieldCheckIcon className="size-4 text-emerald-400 shrink-0" />
                <span>Compra protegida · MercadoPago</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <p className="m-0">
            &copy; {currentYear} MR. RABBIT México. Todos los derechos reservados.
          </p>
          <div className="flex items-center gap-4">
            <Link to="/catalogo" className="text-zinc-400 hover:text-white no-underline">
              Catálogo
            </Link>
            <Link to="/cuidados" className="text-zinc-400 hover:text-white no-underline">
              Cuidados
            </Link>
            <Link to="/quienes-somos" className="text-zinc-400 hover:text-white no-underline">
              Quiénes somos
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
