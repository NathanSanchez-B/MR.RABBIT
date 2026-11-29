import { Link, useLocation } from 'react-router-dom';
import {
  MapPinIcon,
  MessageCircleIcon,
  ShieldCheckIcon,
  HeartHandshakeIcon
} from 'lucide-react';
import logo from '../assets/Logo.png';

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
    <footer className="border-t border-zinc-200 bg-zinc-950 text-zinc-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Identidad de Marca */}
          <div className="lg:col-span-4 space-y-4">
            <Link
              to="/"
              className="inline-flex items-center gap-3 text-white no-underline"
            >
              <div className="flex size-11 items-center justify-center rounded-xl bg-primary/20 border border-primary/40 p-1.5">
                <img
                  src={logo}
                  alt="MR. RABBIT Logo"
                  className="h-full w-auto object-contain"
                />
              </div>
              <div>
                <span className="block text-lg font-extrabold tracking-tight text-white leading-none">
                  MR. RABBIT
                </span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-purple-300">
                  Nutrición Especializada
                </span>
              </div>
            </Link>

            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-sm m-0">
              Alimentación formulada con botánicos naturales (caléndula, rosa de castilla y
              manzanilla), henos selectos y paquetes con envío gratis para conejos y cuyos.
            </p>

            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <MapPinIcon className="size-4 text-purple-400 shrink-0" />
              <span>Chihuahua, Chih. · Envíos a todo México</span>
            </div>
          </div>

          {/* Navegación Principal y Catálogo */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white m-0">
              Tienda y Categorías
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm list-none p-0 m-0">
              <li>
                <Link to="/" className="text-zinc-400 hover:text-white no-underline transition-colors">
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
                  to="/catalogo?categoria=alimento-conejos"
                  className="text-zinc-400 hover:text-white no-underline transition-colors"
                >
                  Alimento para conejos
                </Link>
              </li>
              <li>
                <Link
                  to="/catalogo?categoria=alimento-roedores"
                  className="text-zinc-400 hover:text-white no-underline transition-colors"
                >
                  Alimento para roedores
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
                  Paquetes con Envío Gratis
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

          {/* Guías de Cuidados y Contacto */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white m-0">
              Guías de Cuidado
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm list-none p-0 m-0">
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

            <h4 className="text-xs font-bold uppercase tracking-wider text-white pt-3 m-0">
              Contacto Directo
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm list-none p-0 m-0">
              <li>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 no-underline font-semibold"
                >
                  <MessageCircleIcon className="size-3.5" />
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

          {/* Compromiso Ético */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white m-0">
              Compromiso MR. RABBIT
            </h4>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-2.5 text-xs text-zinc-300">
              <div className="flex items-center gap-2 font-bold text-white">
                <HeartHandshakeIcon className="size-4 text-purple-400 shrink-0" />
                <span>Bienestar y Ética Animal</span>
              </div>
              <p className="m-0 leading-relaxed text-zinc-400">
                Queda estrictamente prohibida la venta o comercialización de animales vivos en esta
                plataforma.
              </p>
              <div className="pt-2 border-t border-white/10 flex items-center gap-2 text-zinc-400">
                <ShieldCheckIcon className="size-4 text-emerald-400 shrink-0" />
                <span>Pagos protegidos con MercadoPago</span>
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
