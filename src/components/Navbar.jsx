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
  const [openMobileAccordion, setOpenMobileAccordion] = useState(null); // 'catalogo' | 'cuidados' | null
  const navRef = useRef(null);

  const closeAll = () => {
    setIsMobileMenuOpen(false);
    setOpenDropdown(null);
    setOpenMobileAccordion(null);
  };

  // Cerrar el menú móvil automáticamente al navegar a cualquier ruta o filtro
  const routeKey = `${location.pathname}${location.search}`;
  const [prevRouteKey, setPrevRouteKey] = useState(routeKey);
  if (prevRouteKey !== routeKey) {
    setPrevRouteKey(routeKey);
    if (isMobileMenuOpen) {
      setIsMobileMenuOpen(false);
      setOpenMobileAccordion(null);
    }
    if (openDropdown !== null) {
      setOpenDropdown(null);
    }
  }

  // Bloquear el scroll del body mientras el drawer móvil esté abierto
  useEffect(() => {
    if (!isMobileMenuOpen) return undefined;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [isMobileMenuOpen]);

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
        setOpenMobileAccordion(null);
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
    <>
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
            onClick={() => {
              setIsMobileMenuOpen((v) => {
                if (v) setOpenMobileAccordion(null);
                return !v;
              });
            }}
            aria-label="Menú de navegación"
            aria-expanded={isMobileMenuOpen}
            className="inline-flex size-11 items-center justify-center rounded-full border border-white/15 text-white hover:bg-white/10"
          >
            {isMobileMenuOpen ? <XIcon className="size-5" /> : <MenuIcon className="size-5" />}
          </button>
        </div>
      </div>
    </header>

      {/* Drawer Lateral Móvil de Pantalla Completa (100dvh) */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menú de navegación móvil"
        >
          {/* Backdrop oscuro que cierra al tocar fuera */}
          <button
            type="button"
            aria-label="Cerrar menú de navegación"
            onClick={closeAll}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm border-0 p-0 cursor-default"
          />

          {/* Panel deslizante derecho */}
          <div className="relative z-10 ml-auto flex h-[100dvh] w-[86%] max-w-sm flex-col bg-neutral-950 text-white border-l border-white/10 shadow-2xl">
            {/* Cabecera fija del drawer */}
            <div className="flex h-16 shrink-0 items-center justify-between px-5 border-b border-white/10">
              <Link
                to="/"
                onClick={closeAll}
                className="flex items-center gap-2.5 text-white no-underline"
              >
                <img
                  src={logo}
                  alt="MR. RABBIT Logo"
                  className="h-8 w-auto shrink-0 object-contain"
                />
                <span className="text-base font-black tracking-tight text-white">
                  MR. RABBIT
                </span>
              </Link>

              <button
                type="button"
                onClick={closeAll}
                aria-label="Cerrar menú"
                className="inline-flex size-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/15 transition-colors"
              >
                <XIcon className="size-5" />
              </button>
            </div>

            {/* Cuerpo central con scroll interno */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <nav className="divide-y divide-white/10" aria-label="Navegación móvil">
                {/* 1. Inicio */}
                <div className="py-1.5">
                  <NavLink
                    to="/"
                    end
                    onClick={closeAll}
                    className={({ isActive }) =>
                      `flex items-center text-base font-semibold no-underline transition-colors ${
                        isActive
                          ? 'rounded-full bg-[#8e22bb] px-4 py-2.5 text-white'
                          : 'py-2 text-zinc-100 hover:text-white'
                      }`
                    }
                  >
                    Inicio
                  </NavLink>
                </div>

                {/* 2. Quiénes somos */}
                <div className="py-1.5">
                  <NavLink
                    to="/quienes-somos"
                    onClick={closeAll}
                    className={({ isActive }) =>
                      `flex items-center text-base font-semibold no-underline transition-colors ${
                        isActive
                          ? 'rounded-full bg-[#8e22bb] px-4 py-2.5 text-white'
                          : 'py-2 text-zinc-100 hover:text-white'
                      }`
                    }
                  >
                    Quiénes somos
                  </NavLink>
                </div>

                {/* 3. Catálogo Completo (acordeón plegable, cerrado por defecto) */}
                <div>
                  <button
                    type="button"
                    aria-expanded={openMobileAccordion === 'catalogo'}
                    onClick={() =>
                      setOpenMobileAccordion((curr) => (curr === 'catalogo' ? null : 'catalogo'))
                    }
                    className={`flex w-full items-center justify-between py-3.5 text-left text-base font-semibold transition-colors ${
                      isCatalogActive ? 'text-[#c084fc]' : 'text-zinc-100 hover:text-white'
                    }`}
                  >
                    <span>Catálogo Completo</span>
                    <ChevronDownIcon
                      className={`size-4 shrink-0 text-zinc-400 transition-transform duration-200 ${
                        openMobileAccordion === 'catalogo' ? 'rotate-180 text-white' : ''
                      }`}
                    />
                  </button>

                  {openMobileAccordion === 'catalogo' && (
                    <div className="pb-3 pl-3 space-y-0.5 border-l border-white/15 ml-1">
                      {CATALOG_CATEGORIES.map((cat) => (
                        <Link
                          key={cat.href}
                          to={cat.href}
                          onClick={closeAll}
                          className="flex items-center rounded-lg px-2.5 py-2 text-sm font-medium text-zinc-300 hover:bg-white/5 hover:text-white no-underline transition-colors"
                        >
                          {cat.label}
                        </Link>
                      ))}
                      <Link
                        to="/catalogo"
                        onClick={closeAll}
                        className="flex items-center rounded-lg px-2.5 py-2 text-sm font-semibold text-[#c084fc] hover:bg-white/5 hover:text-white no-underline transition-colors"
                      >
                        Ver todo el catálogo &rarr;
                      </Link>
                    </div>
                  )}
                </div>

                {/* 4. Guías de Cuidados (acordeón plegable, cerrado por defecto) */}
                <div>
                  <button
                    type="button"
                    aria-expanded={openMobileAccordion === 'cuidados'}
                    onClick={() =>
                      setOpenMobileAccordion((curr) => (curr === 'cuidados' ? null : 'cuidados'))
                    }
                    className={`flex w-full items-center justify-between py-3.5 text-left text-base font-semibold transition-colors ${
                      isCareActive ? 'text-[#c084fc]' : 'text-zinc-100 hover:text-white'
                    }`}
                  >
                    <span>Guías de Cuidados</span>
                    <ChevronDownIcon
                      className={`size-4 shrink-0 text-zinc-400 transition-transform duration-200 ${
                        openMobileAccordion === 'cuidados' ? 'rotate-180 text-white' : ''
                      }`}
                    />
                  </button>

                  {openMobileAccordion === 'cuidados' && (
                    <div className="pb-3 pl-3 space-y-0.5 border-l border-white/15 ml-1">
                      {CARE_GUIDES.map((guide) => (
                        <Link
                          key={guide.href}
                          to={guide.href}
                          onClick={closeAll}
                          className="flex items-center rounded-lg px-2.5 py-2 text-sm font-medium text-zinc-300 hover:bg-white/5 hover:text-white no-underline transition-colors"
                        >
                          {guide.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </nav>

              {/* Bloque de Administración compacto (solo si es admin) */}
              {user?.role === 'admin' && (
                <div className="mt-2 pt-4 border-t border-white/10">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-2.5">
                    ADMINISTRACIÓN
                  </span>
                  <div className="grid grid-cols-2 gap-2.5">
                    <NavLink
                      to="/admin/inventario"
                      onClick={closeAll}
                      className={({ isActive }) =>
                        `inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold uppercase tracking-wider whitespace-nowrap no-underline transition-colors ${
                          isActive
                            ? 'border-[#8e22bb] bg-[#8e22bb] text-white'
                            : 'border-white/10 bg-white/5 text-zinc-200 hover:bg-white/10 hover:text-white'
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
                        `inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold uppercase tracking-wider whitespace-nowrap no-underline transition-colors ${
                          isActive
                            ? 'border-[#8e22bb] bg-[#8e22bb] text-white'
                            : 'border-white/10 bg-white/5 text-zinc-200 hover:bg-white/10 hover:text-white'
                        }`
                      }
                    >
                      <PackageCheckIcon className="size-3.5 shrink-0" />
                      Pedidos
                    </NavLink>
                  </div>
                </div>
              )}
            </div>

            {/* Pie fijo del drawer (protegido contra barra de Safari en iOS) */}
            <div className="shrink-0 border-t border-white/10 bg-neutral-950 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] space-y-3">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeAll}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/15 py-2.5 text-sm font-medium text-emerald-300 hover:bg-emerald-500/20 no-underline transition-colors"
              >
                <MessageCircleIcon className="size-4 shrink-0" />
                Dudas por WhatsApp
              </a>

              {user ? (
                <div className="space-y-2 pt-1">
                  <div className="px-1 text-center">
                    {user.displayName && (
                      <p className="text-xs font-semibold text-zinc-200 truncate m-0">
                        {user.displayName}
                      </p>
                    )}
                    <p className="text-xs text-zinc-400 truncate m-0">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      closeAll();
                    }}
                    className="flex w-full items-center justify-center gap-1.5 rounded-full py-2 text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <LogOutIcon className="size-4 shrink-0" />
                    Cerrar sesión
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  onClick={closeAll}
                  className="flex w-full items-center justify-center rounded-full bg-[#8e22bb] hover:bg-[#771b9e] py-2.5 text-sm font-semibold text-white no-underline transition-colors"
                >
                  Iniciar sesión
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;
