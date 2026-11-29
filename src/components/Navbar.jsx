import { useState, useRef, useEffect } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  ChevronDownIcon,
  ShoppingBagIcon,
  MessageCircleIcon,
  MenuIcon,
  XIcon,
  ShieldCheckIcon,
  LogOutIcon
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import logo from '../assets/Logo.png';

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
  const { cartCount } = useCart();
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

  const isCatalogActive = location.pathname.startsWith('/catalogo') || location.pathname.startsWith('/producto');
  const isCareActive = location.pathname.startsWith('/cuidados');

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-50 w-full border-b border-zinc-200/80 bg-white/95 backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Marca */}
        <NavLink
          to="/"
          onClick={closeAll}
          className="flex items-center gap-2.5 text-zinc-950 no-underline focus-visible:outline-none"
        >
          <div className="flex size-10 items-center justify-center rounded-xl bg-zinc-950 p-1.5 shadow-xs">
            <img src={logo} alt="MR. RABBIT Logo" className="h-full w-auto object-contain" />
          </div>
          <div className="flex flex-col">
            <span className="text-base font-extrabold tracking-tight leading-none text-zinc-950">
              MR. RABBIT
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-primary">
              Nutrición Especializada
            </span>
          </div>
        </NavLink>

        {/* Navegación Desktop (Orden exacto de 5 pestañas principales) */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Navegación principal">
          {/* 1. Inicio */}
          <NavLink
            to="/"
            end
            onClick={closeAll}
            className={({ isActive }) =>
              `px-3.5 py-2 rounded-lg text-sm font-semibold no-underline transition-colors ${
                isActive
                  ? 'text-primary bg-purple-50/90'
                  : 'text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100/70'
              }`
            }
          >
            Inicio
          </NavLink>

          {/* 2. Quiénes somos */}
          <NavLink
            to="/quienes-somos"
            onClick={closeAll}
            className={({ isActive }) =>
              `px-3.5 py-2 rounded-lg text-sm font-semibold no-underline transition-colors ${
                isActive
                  ? 'text-primary bg-purple-50/90'
                  : 'text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100/70'
              }`
            }
          >
            Quiénes somos
          </NavLink>

          {/* 3. Catálogo con desplegable por categorías */}
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown('catalogo')}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <div className="flex items-center">
              <Link
                to="/catalogo"
                onClick={closeAll}
                className={`pl-3.5 pr-1.5 py-2 rounded-l-lg text-sm font-semibold no-underline transition-colors ${
                  isCatalogActive
                    ? 'text-primary bg-purple-50/90'
                    : 'text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100/70'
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
                className={`pr-2.5 pl-1 py-2 rounded-r-lg text-sm transition-colors ${
                  isCatalogActive
                    ? 'text-primary bg-purple-50/90'
                    : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/70'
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
              <div className="absolute left-0 top-full pt-2 w-80 z-50">
                <div className="rounded-2xl border border-zinc-200 bg-white p-2 shadow-xl">
                  <div className="px-3 py-1.5 border-b border-zinc-100 mb-1 flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                      Categorías
                    </span>
                    <Link
                      to="/catalogo"
                      onClick={closeAll}
                      className="text-xs font-semibold text-primary hover:underline no-underline"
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
                        <span className="text-sm font-semibold text-zinc-900 group-hover:text-primary">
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

          {/* 4. Cuidados con desplegable exclusivo para Conejos y Cuyos */}
          <div
            className="relative"
            onMouseEnter={() => setOpenDropdown('cuidados')}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <div className="flex items-center">
              <Link
                to="/cuidados"
                onClick={closeAll}
                className={`pl-3.5 pr-1.5 py-2 rounded-l-lg text-sm font-semibold no-underline transition-colors ${
                  isCareActive
                    ? 'text-primary bg-purple-50/90'
                    : 'text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100/70'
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
                className={`pr-2.5 pl-1 py-2 rounded-r-lg text-sm transition-colors ${
                  isCareActive
                    ? 'text-primary bg-purple-50/90'
                    : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/70'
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
              <div className="absolute left-0 top-full pt-2 w-72 z-50">
                <div className="rounded-2xl border border-zinc-200 bg-white p-2 shadow-xl">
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
                        <span className="text-sm font-semibold text-zinc-900 group-hover:text-primary">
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

          {/* 5. Dudas por WhatsApp */}
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50/80 no-underline transition-colors"
          >
            <MessageCircleIcon className="size-4 text-emerald-600" />
            Dudas por WhatsApp
          </a>
        </nav>

        {/* Acciones Derecha: Admin, Carrito y Usuario */}
        <div className="hidden lg:flex items-center gap-2.5">
          {user?.role === 'admin' && (
            <div className="flex items-center gap-1 pr-2 border-r border-zinc-200">
              <NavLink
                to="/admin/inventario"
                onClick={closeAll}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider no-underline ${
                    isActive
                      ? 'bg-zinc-900 text-white'
                      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                  }`
                }
              >
                <ShieldCheckIcon className="size-3.5" />
                Inventario
              </NavLink>
              <NavLink
                to="/admin/pedidos"
                onClick={closeAll}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider no-underline ${
                    isActive
                      ? 'bg-zinc-900 text-white'
                      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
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
            className="relative inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50/80 px-3.5 py-2 text-sm font-semibold text-zinc-900 hover:bg-zinc-100 no-underline transition-colors"
          >
            <ShoppingBagIcon className="size-4 text-primary" />
            <span>Carrito</span>
            {cartCount > 0 && (
              <Badge className="h-5 min-w-5 px-1.5 text-[11px] font-bold">
                {cartCount}
              </Badge>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-2 pl-1">
              <span
                className="max-w-[150px] truncate text-xs font-medium text-zinc-600"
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
                className="text-zinc-600 hover:text-destructive"
              >
                <LogOutIcon className="size-3.5" />
                Salir
              </Button>
            </div>
          ) : (
            <Button asChild size="sm" className="rounded-xl">
              <Link to="/login" onClick={closeAll} className="no-underline">
                Ingresar
              </Link>
            </Button>
          )}
        </div>

        {/* Botones Móvil (Carrito rápido + Hamburguesa) */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            to="/carrito"
            onClick={closeAll}
            aria-label="Ir al carrito"
            className="relative inline-flex items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 p-2 text-zinc-900 no-underline"
          >
            <ShoppingBagIcon className="size-5 text-primary" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((v) => !v)}
            aria-label="Menú de navegación"
            aria-expanded={isMobileMenuOpen}
            className="inline-flex items-center justify-center rounded-xl border border-zinc-200 p-2 text-zinc-800 hover:bg-zinc-100"
          >
            {isMobileMenuOpen ? <XIcon className="size-5" /> : <MenuIcon className="size-5" />}
          </button>
        </div>
      </div>

      {/* Menú Móvil Desplegable */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-zinc-200 bg-white px-4 pt-3 pb-6 shadow-xl">
          <nav className="grid gap-1" aria-label="Navegación móvil">
            <NavLink
              to="/"
              end
              onClick={closeAll}
              className={({ isActive }) =>
                `rounded-xl px-3 py-2.5 text-sm font-semibold no-underline ${
                  isActive ? 'bg-purple-50 text-primary' : 'text-zinc-800'
                }`
              }
            >
              1. Inicio
            </NavLink>

            <NavLink
              to="/quienes-somos"
              onClick={closeAll}
              className={({ isActive }) =>
                `rounded-xl px-3 py-2.5 text-sm font-semibold no-underline ${
                  isActive ? 'bg-purple-50 text-primary' : 'text-zinc-800'
                }`
              }
            >
              2. Quiénes somos
            </NavLink>

            {/* Catálogo y subcategorías móvil */}
            <div className="rounded-xl bg-zinc-50/80 p-2 my-1">
              <Link
                to="/catalogo"
                onClick={closeAll}
                className="block px-2 py-1.5 text-sm font-bold text-zinc-900 no-underline"
              >
                3. Catálogo Completo
              </Link>
              <div className="grid gap-1 pl-2 mt-1 border-l-2 border-purple-200">
                {CATALOG_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.href}
                    to={cat.href}
                    onClick={closeAll}
                    className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:text-primary no-underline"
                  >
                    {cat.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Cuidados móvil */}
            <div className="rounded-xl bg-zinc-50/80 p-2 my-1">
              <Link
                to="/cuidados"
                onClick={closeAll}
                className="block px-2 py-1.5 text-sm font-bold text-zinc-900 no-underline"
              >
                4. Guías de Cuidados
              </Link>
              <div className="grid gap-1 pl-2 mt-1 border-l-2 border-purple-200">
                {CARE_GUIDES.map((guide) => (
                  <Link
                    key={guide.href}
                    to={guide.href}
                    onClick={closeAll}
                    className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:text-primary no-underline"
                  >
                    {guide.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Dudas por WhatsApp */}
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={closeAll}
              className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-sm font-semibold text-emerald-800 no-underline mt-1"
            >
              <MessageCircleIcon className="size-4 text-emerald-600" />
              5. Dudas por WhatsApp
            </a>

            {user?.role === 'admin' && (
              <div className="mt-3 pt-3 border-t border-zinc-200 grid grid-cols-2 gap-2">
                <Link
                  to="/admin/inventario"
                  onClick={closeAll}
                  className="rounded-xl bg-zinc-900 px-3 py-2 text-center text-xs font-bold uppercase text-white no-underline"
                >
                  Admin Inventario
                </Link>
                <Link
                  to="/admin/pedidos"
                  onClick={closeAll}
                  className="rounded-xl bg-zinc-900 px-3 py-2 text-center text-xs font-bold uppercase text-white no-underline"
                >
                  Admin Pedidos
                </Link>
              </div>
            )}

            <div className="mt-3 pt-3 border-t border-zinc-200 flex items-center justify-between">
              {user ? (
                <>
                  <span className="text-xs text-zinc-600 truncate max-w-[200px]">
                    {user.email}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => {
                      logout();
                      closeAll();
                    }}
                  >
                    Salir
                  </Button>
                </>
              ) : (
                <Button asChild className="w-full">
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
