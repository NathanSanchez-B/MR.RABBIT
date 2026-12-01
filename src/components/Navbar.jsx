import { useState, useRef, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  ChevronDownIcon,
  ShoppingBagIcon,
  MessageCircleIcon,
  MenuIcon,
  XIcon,
  ShieldCheckIcon,
  PackageCheckIcon,
  LogOutIcon
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import logo from '../assets/logo.png';

const WHATSAPP_URL =
  'https://wa.me/526142328935?text=Hola%20MR.%20RABBIT%2C%20tengo%20una%20duda%20sobre%20sus%20productos.';

const CATALOG_CATEGORIES = [
  {
    label: 'Alimento para conejos',
    desc: 'Conejina Clásica, Especial, Premium y henos selectos',
    href: '/catalogo?categoria=alimento-conejos'
  },
  {
    label: 'Alimento para roedores',
    desc: 'Fórmulas balanceadas para cuyos y hámsteres',
    href: '/catalogo?categoria=alimento-roedores'
  },
  {
    label: 'Snacks y frutas',
    desc: 'Premios botánicos, flores y fruta deshidratada',
    href: '/catalogo?categoria=snacks'
  },
  {
    label: 'Paquetes',
    desc: 'Combos configurables con envío gratis incluido',
    href: '/catalogo?categoria=paquetes'
  },
  {
    label: 'Accesorios',
    desc: 'Higiene, hábitat, comederos y recreación',
    href: '/catalogo?categoria=accesorios'
  }
];

const CARE_GUIDES = [
  {
    label: 'Cuidado de Conejos',
    desc: 'Heno base, hidratación, hábitat seguro e higiene',
    href: '/cuidados?especie=conejos'
  },
  {
    label: 'Cuidado de Cuyos',
    desc: 'Vitamina C diaria, alimentación verde y sustrato',
    href: '/cuidados?especie=cuyos'
  }
];

function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount, isCartBouncing } = useCart();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null); // 'catalogo' | 'cuidados' | null
  const navRef = useRef(null);

  const closeAll = () => {
    setIsMobileMenuOpen(false);
    setOpenDropdown(null);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const isCatalogActive =
    location.pathname.startsWith('/catalogo') || location.pathname.startsWith('/producto');
  const isCareActive = location.pathname.startsWith('/cuidados');

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-50 w-full border-b border-white/10 bg-neutral-950 text-white"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Marca con logo integrado directamente sin recuadro */}
        <NavLink
          to="/"
          onClick={closeAll}
          className="flex shrink-0 items-center gap-2.5 text-white no-underline whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c084fc] rounded-lg"
        >
          <img
            src={logo}
            alt="MR. RABBIT Logo"
            className="h-9 w-auto shrink-0 object-contain"
          />
          <div className="flex flex-col whitespace-nowrap">
            <span className="text-base font-black tracking-tight leading-none text-white">
              MR. RABBIT
            </span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#c084fc]">
              Nutrición Especializada
            </span>
          </div>
        </NavLink>

        {/* Navegación Desktop en una sola línea (sin WhatsApp, ya existe el botón flotante) */}
        <nav
          className="hidden lg:flex items-center gap-1 whitespace-nowrap"
          aria-label="Navegación principal"
        >
          <NavLink
            to="/"
            end
            onClick={closeAll}
            className={({ isActive }) =>
              `px-3.5 py-2 rounded-full text-sm font-semibold whitespace-nowrap no-underline transition-colors ${
                isActive
                  ? 'bg-[#8e22bb] text-white'
                  : 'text-zinc-200 hover:text-white hover:bg-white/10'
              }`
            }
          >
            Inicio
          </NavLink>

          <NavLink
            to="/quienes-somos"
            onClick={closeAll}
            className={({ isActive }) =>
              `px-3.5 py-2 rounded-full text-sm font-semibold whitespace-nowrap no-underline transition-colors ${
                isActive
                  ? 'bg-[#8e22bb] text-white'
                  : 'text-zinc-200 hover:text-white hover:bg-white/10'
              }`
            }
          >
            Quiénes somos
          </NavLink>

          {/* Catálogo con desplegable por categorías */}
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown('catalogo')}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <div className="flex items-center">
              <Link
                to="/catalogo"
                onClick={closeAll}
                className={`pl-3.5 pr-1.5 py-2 rounded-l-full text-sm font-semibold whitespace-nowrap no-underline transition-colors ${
                  isCatalogActive
                    ? 'bg-[#8e22bb] text-white'
                    : 'text-zinc-200 hover:text-white hover:bg-white/10'
                }`}
              >
                Catálogo
              </Link>
              <button
                type="button"
                aria-expanded={openDropdown === 'catalogo'}
                aria-label="Abrir categorías del catálogo"
                onClick={() =>
                  setOpenDropdown((curr) => (curr === 'catalogo' ? null : 'catalogo'))
                }
                className={`pr-2.5 pl-1 py-2 rounded-r-full text-sm whitespace-nowrap transition-colors ${
                  isCatalogActive
                    ? 'bg-[#8e22bb] text-white'
                    : 'text-zinc-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <ChevronDownIcon
                  className={`size-4 transition-transform duration-150 ${
                    openDropdown === 'catalogo' ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            {openDropdown === 'catalogo' && (
              <div className="absolute left-0 top-full pt-2 w-80 z-50 whitespace-normal">
                <div className="rounded-2xl border border-zinc-200 bg-white p-2 text-zinc-900 shadow-lg">
                  <div className="px-3 py-1.5 border-b border-zinc-100 mb-1 flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                      Categorías
                    </span>
                    <Link
                      to="/catalogo"
                      onClick={closeAll}
                      className="text-xs font-semibold text-[#8e22bb] hover:underline no-underline whitespace-nowrap"
                    >
                      Ver todo &rarr;
                    </Link>
                  </div>
                  <div className="grid gap-0.5">
                    {CATALOG_CATEGORIES.map((cat) => (
                      <Link
                        key={cat.href}
                        to={cat.href}
                        onClick={closeAll}
                        className="group flex flex-col rounded-xl px-3 py-2 no-underline hover:bg-purple-50/70 transition-colors"
                      >
                        <span className="text-sm font-semibold text-zinc-900 group-hover:text-[#8e22bb]">
                          {cat.label}
                        </span>
                        <span className="text-xs text-zinc-500">{cat.desc}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Cuidados con desplegable exclusivo para Conejos y Cuyos */}
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown('cuidados')}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <div className="flex items-center">
              <Link
                to="/cuidados"
                onClick={closeAll}
                className={`pl-3.5 pr-1.5 py-2 rounded-l-full text-sm font-semibold whitespace-nowrap no-underline transition-colors ${
                  isCareActive
                    ? 'bg-[#8e22bb] text-white'
                    : 'text-zinc-200 hover:text-white hover:bg-white/10'
                }`}
              >
                Cuidados
              </Link>
              <button
                type="button"
                aria-expanded={openDropdown === 'cuidados'}
                aria-label="Abrir guías de cuidado"
                onClick={() =>
                  setOpenDropdown((curr) => (curr === 'cuidados' ? null : 'cuidados'))
                }
                className={`pr-2.5 pl-1 py-2 rounded-r-full text-sm whitespace-nowrap transition-colors ${
                  isCareActive
                    ? 'bg-[#8e22bb] text-white'
                    : 'text-zinc-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <ChevronDownIcon
                  className={`size-4 transition-transform duration-150 ${
                    openDropdown === 'cuidados' ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            {openDropdown === 'cuidados' && (
              <div className="absolute left-0 top-full pt-2 w-72 z-50 whitespace-normal">
                <div className="rounded-2xl border border-zinc-200 bg-white p-2 text-zinc-900 shadow-lg">
                  <div className="px-3 py-1.5 border-b border-zinc-100 mb-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                      Guías por Especie
                    </span>
                  </div>
                  <div className="grid gap-0.5">
                    {CARE_GUIDES.map((guide) => (
                      <Link
                        key={guide.href}
                        to={guide.href}
                        onClick={closeAll}
                        className="group flex flex-col rounded-xl px-3 py-2.5 no-underline hover:bg-purple-50/70 transition-colors"
                      >
                        <span className="text-sm font-semibold text-zinc-900 group-hover:text-[#8e22bb]">
                          {guide.label}
                        </span>
                        <span className="text-xs text-zinc-500">{guide.desc}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Acciones Derecha: Admin, Carrito y Usuario en una sola línea */}
        <div className="hidden lg:flex shrink-0 items-center gap-2 whitespace-nowrap">
          {user?.role === 'admin' && (
            <div className="flex shrink-0 items-center gap-1 pr-2 border-r border-white/15 whitespace-nowrap">
              <NavLink
                to="/admin/inventario"
                onClick={closeAll}
                className={({ isActive }) =>
                  `inline-flex shrink-0 items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap no-underline transition-colors ${
                    isActive
                      ? 'bg-[#8e22bb] text-white'
                      : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <ShieldCheckIcon className="size-3.5 shrink-0" />
                Inventario
              </NavLink>
              <NavLink
                to="/admin/pedidos"
                onClick={closeAll}
                className={({ isActive }) =>
                  `inline-flex shrink-0 items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap no-underline transition-colors ${
                    isActive
                      ? 'bg-[#8e22bb] text-white'
                      : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                Pedidos
              </NavLink>
            </div>
          )}

          <Link
            to="/carrito"
            onClick={closeAll}
            className="relative inline-flex shrink-0 items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-sm font-semibold text-white hover:bg-white/15 whitespace-nowrap no-underline transition-colors"
          >
            <ShoppingBagIcon className="size-4 text-[#c084fc] shrink-0" />
            <span>Carrito</span>
            {cartCount > 0 && (
              <Badge
                className={`h-5 min-w-5 bg-[#8e22bb] text-white px-1.5 text-[11px] font-bold ${
                  isCartBouncing ? 'animate-cart-bounce-once' : ''
                }`}
              >
                {cartCount}
              </Badge>
            )}
          </Link>

          {user ? (
            <div className="flex shrink-0 items-center gap-2 pl-1 whitespace-nowrap">
              <span
                className="max-w-[130px] truncate text-xs font-medium text-zinc-300"
                title={user.email}
              >
                {user.displayName || user.email}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => {
                  logout();
                  closeAll();
                }}
                className="whitespace-nowrap text-zinc-300 hover:bg-white/10 hover:text-rose-400"
              >
                <LogOutIcon className="size-3.5 shrink-0" />
                Salir
              </Button>
            </div>
          ) : (
            <Button
              asChild
              size="sm"
              className="rounded-full bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold px-4 whitespace-nowrap"
            >
              <Link to="/login" onClick={closeAll} className="no-underline whitespace-nowrap">
                Ingresar
              </Link>
            </Button>
          )}
        </div>

        {/* Botones Móvil (Carrito rápido + Hamburguesa con targets >= 44px) */}
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <Link
            to="/carrito"
            onClick={closeAll}
            aria-label="Ir al carrito"
            className="relative inline-flex size-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white no-underline"
          >
            <ShoppingBagIcon className="size-5 text-[#c084fc]" />
            {cartCount > 0 && (
              <span
                className={`absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#8e22bb] px-1 text-[10px] font-bold text-white ${
                  isCartBouncing ? 'animate-cart-bounce-once' : ''
                }`}
              >
                {cartCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((v) => !v)}
            aria-label="Menú de navegación"
            aria-expanded={isMobileMenuOpen}
            className="inline-flex size-11 items-center justify-center rounded-full border border-white/15 text-white hover:bg-white/10"
          >
            {isMobileMenuOpen ? <XIcon className="size-5" /> : <MenuIcon className="size-5" />}
          </button>
        </div>
      </div>

      {/* Menú Móvil Desplegable (sin prefijos numéricos, con sección Admin clara) */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-white/10 bg-neutral-950 px-4 pt-3 pb-6 text-white max-h-[calc(100vh-4rem)] overflow-y-auto">
          <nav className="grid gap-1.5" aria-label="Navegación móvil">
            <NavLink
              to="/"
              end
              onClick={closeAll}
              className={({ isActive }) =>
                `flex items-center min-h-[44px] rounded-xl px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap no-underline ${
                  isActive ? 'bg-[#8e22bb] text-white' : 'text-zinc-200 hover:bg-white/5'
                }`
              }
            >
              Inicio
            </NavLink>

            <NavLink
              to="/quienes-somos"
              onClick={closeAll}
              className={({ isActive }) =>
                `flex items-center min-h-[44px] rounded-xl px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap no-underline ${
                  isActive ? 'bg-[#8e22bb] text-white' : 'text-zinc-200 hover:bg-white/5'
                }`
              }
            >
              Quiénes somos
            </NavLink>

            {/* Catálogo y subcategorías móvil */}
            <div className="rounded-xl bg-white/5 p-2.5 my-0.5">
              <Link
                to="/catalogo"
                onClick={closeAll}
                className="flex items-center min-h-[38px] px-2 text-sm font-bold text-white no-underline"
              >
                Catálogo Completo
              </Link>
              <div className="grid gap-0.5 pl-2 mt-1 border-l-2 border-[#8e22bb]">
                {CATALOG_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.href}
                    to={cat.href}
                    onClick={closeAll}
                    className="flex items-center min-h-[38px] rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/5 no-underline"
                  >
                    {cat.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Cuidados móvil */}
            <div className="rounded-xl bg-white/5 p-2.5 my-0.5">
              <Link
                to="/cuidados"
                onClick={closeAll}
                className="flex items-center min-h-[38px] px-2 text-sm font-bold text-white no-underline"
              >
                Guías de Cuidados
              </Link>
              <div className="grid gap-0.5 pl-2 mt-1 border-l-2 border-[#8e22bb]">
                {CARE_GUIDES.map((guide) => (
                  <Link
                    key={guide.href}
                    to={guide.href}
                    onClick={closeAll}
                    className="flex items-center min-h-[38px] rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/5 no-underline"
                  >
                    {guide.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Panel de Administración móvil (visible solo con sesión admin) */}
            {user?.role === 'admin' && (
              <div className="mt-2 rounded-xl border border-[#8e22bb]/40 bg-[#8e22bb]/10 p-3">
                <span className="block text-[10px] font-extrabold uppercase tracking-widest text-[#c084fc] mb-2">
                  Administración
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <NavLink
                    to="/admin/inventario"
                    onClick={closeAll}
                    className={({ isActive }) =>
                      `inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold uppercase tracking-wider whitespace-nowrap no-underline transition-colors ${
                        isActive
                          ? 'bg-[#8e22bb] text-white'
                          : 'bg-white/10 text-white hover:bg-white/15'
                      }`
                    }
                  >
                    <ShieldCheckIcon className="size-4 shrink-0" />
                    Inventario
                  </NavLink>
                  <NavLink
                    to="/admin/pedidos"
                    onClick={closeAll}
                    className={({ isActive }) =>
                      `inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold uppercase tracking-wider whitespace-nowrap no-underline transition-colors ${
                        isActive
                          ? 'bg-[#8e22bb] text-white'
                          : 'bg-white/10 text-white hover:bg-white/15'
                      }`
                    }
                  >
                    <PackageCheckIcon className="size-4 shrink-0" />
                    Pedidos
                  </NavLink>
                </div>
              </div>
            )}

            {/* Contacto rápido por WhatsApp en móvil */}
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={closeAll}
              className="flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-500/15 px-3.5 py-2.5 text-sm font-semibold text-[#10b981] no-underline mt-1"
            >
              <MessageCircleIcon className="size-4 text-[#10b981] shrink-0" />
              Dudas por WhatsApp
            </a>

            <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
              {user ? (
                <>
                  <span className="text-xs text-zinc-300 truncate max-w-[200px]">
                    {user.email}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="border-white/20 bg-transparent text-white hover:bg-white/10 whitespace-nowrap"
                    onClick={() => {
                      logout();
                      closeAll();
                    }}
                  >
                    <LogOutIcon className="size-3.5 mr-1" />
                    Salir
                  </Button>
                </>
              ) : (
                <Button
                  asChild
                  className="w-full min-h-[44px] rounded-full bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold"
                >
                  <Link to="/login" onClick={closeAll} className="no-underline">
                    Iniciar sesión
                  </Link>
                </Button>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

export default Navbar;
