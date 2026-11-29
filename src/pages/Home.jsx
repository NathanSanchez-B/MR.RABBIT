import { resolveProductImage } from "../utils/resolveImage";
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs } from 'firebase/firestore';
import {
  SparklesIcon,
  TruckIcon,
  PackageIcon,
  TagIcon,
  ArrowRightIcon,
  CheckCircle2Icon,
  LeafIcon,
  ShieldCheckIcon,
  ShoppingBagIcon
} from 'lucide-react';
import { db } from '../services/firebase';
import { useCart } from '../hooks/useCart';
import { useFadeUp } from '../hooks/useFadeUp';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MOCK_PRODUCTS } from './Catalog';
import HeroScene from '../components/HeroScene';
import cruellaImg from '../assets/cruella.jpg';
import conejinaClasicaImg from '../assets/conejina-clasica.jpg';
import conejinaEspecialImg from '../assets/conejina-especial.jpg';
import conejinaPremiumImg from '../assets/conejina-premium.jpg';
import comparativaConejinasImg from '../assets/comparativa-conejinas.jpg';
import henoAvenaImg from '../assets/heno-avena.jpg';
import tuboParaRoerImg from '../assets/tubo-para-roer.jpg';
import pelletsAlfalfaImg from '../assets/pellets-alfalfa.jpg';
import snackTartaPremiumImg from '../assets/snack-tarta-premium.jpg';
import arnesConejoImg from '../assets/arnes-conejo.jpg';

const CONEJINA_FORMULAS = [
  {
    id: 'clasica',
    name: 'Conejina Clásica',
    subtitle: 'Fórmula Crecimiento y Energética',
    badgeText: 'Etiqueta Verde',
    priceRef: 185,
    presentation: '1 kg',
    image: conejinaClasicaImg,
    topBarClass: 'bg-[#10b981]',
    badgeClass: 'bg-[#10b981] text-white',
    borderHoverClass: 'hover:border-[#10b981]',
    idealFor: 'Hembras gestantes, lactancia y gazapos en desarrollo',
    proteinProfile: 'Mayor aporte de proteína y nutrientes esenciales',
    pelletType: 'Pellet estándar nutritivo de alta energía',
    highlights: [
      'Aporte superior de proteína para etapas de alta demanda metabólica',
      'Favorece el desarrollo óseo y muscular en gazapos',
      'Balance óptimo de fibra para digestión activa'
    ]
  },
  {
    id: 'especial',
    name: 'Conejina Especial',
    subtitle: 'Fórmula Mantenimiento Adulto',
    badgeText: 'Etiqueta Morada',
    priceRef: 210,
    presentation: '1 kg',
    image: conejinaEspecialImg,
    topBarClass: 'bg-[#8e22bb]',
    badgeClass: 'bg-[#8e22bb] text-white',
    borderHoverClass: 'hover:border-[#8e22bb]/60',
    idealFor: 'Conejos adultos de interior y control de peso estable',
    proteinProfile: 'Proteína moderada balanceada para mantenimiento diario',
    pelletType: 'Pellet delgado de fácil masticación y alta palatabilidad',
    highlights: [
      'Pellet delgado que promueve un desgaste dental uniforme',
      'Previene el sobrepeso manteniendo energía constante',
      'Fórmula equilibrada para consumo diario junto con su heno'
    ]
  },
  {
    id: 'premium',
    name: 'Conejina Premium',
    subtitle: 'Fórmula Botánica Funcional',
    badgeText: 'Etiqueta Roja',
    priceRef: 250,
    presentation: '1 kg',
    image: conejinaPremiumImg,
    topBarClass: 'bg-rose-600',
    badgeClass: 'bg-rose-600 text-white',
    borderHoverClass: 'hover:border-rose-400',
    idealFor: 'Conejos exigentes, digestión sensible y refuerzo inmunológico',
    proteinProfile: 'Enriquecida con botánicos naturales y antioxidantes',
    pelletType: 'Pellet selecto con infusión floral aromática',
    highlights: [
      'Con caléndula, rosa de castilla y manzanilla natural',
      'Rica en antioxidantes que fortalecen piel, pelaje y defensas',
      'Efecto calmante y digestivo 100% libre de conservadores artificiales'
    ]
  }
];

const REFERENCE_BUNDLES = [
  {
    id: 'paquete-clasico',
    name: 'Paquete Clásico',
    price: 450,
    formula: 'Base Conejina Clásica (Verde)',
    image: conejinaClasicaImg,
    description:
      'Incluye base de Conejina Clásica + complementos de heno y snack a elegir en el configurador.',
    optionsPreview: ['Complemento 1 kg a elegir', 'Snack natural a elegir']
  },
  {
    id: 'paquete-especial',
    name: 'Paquete Especial',
    price: 500,
    formula: 'Base Conejina Especial (Morada)',
    image: conejinaEspecialImg,
    description:
      'Incluye base de Conejina Especial de pellet delgado + heno selecto y premio botánico configurable.',
    optionsPreview: ['Complemento 1 kg a elegir', 'Snack floral o frutal a elegir']
  },
  {
    id: 'paquete-premium',
    name: 'Paquete Premium',
    price: 550,
    formula: 'Base Conejina Premium Botánica (Roja)',
    image: conejinaPremiumImg,
    description:
      'Nuestra experiencia completa con Conejina Premium enriquecida con caléndula, rosa de castilla y manzanilla.',
    optionsPreview: ['Complemento premium a elegir', 'Mix botánico/frutal a elegir']
  }
];

const EXPLORE_CATEGORIES = [
  {
    slug: 'alimento-conejos',
    title: 'Alimento para conejos',
    description: 'Conejina Clásica, Especial, Premium y henos frescos de corte selecto.',
    image: conejinaEspecialImg
  },
  {
    slug: 'alimento-roedores',
    title: 'Alimento para roedores',
    description: 'Pellets de alfalfa, mix botánico y nutrición especializada para cuyos y hámsteres.',
    image: pelletsAlfalfaImg
  },
  {
    slug: 'snacks',
    title: 'Snacks y frutas',
    description: 'Flores botánicas, tartas herbales, fruta deshidratada y premios naturales.',
    image: snackTartaPremiumImg
  },
  {
    slug: 'paquetes',
    title: 'Paquetes con Envío Gratis',
    description: 'Combos configurables a tu medida con envío sin costo incluido.',
    image: comparativaConejinasImg
  },
  {
    slug: 'accesorios',
    title: 'Accesorios y hábitat',
    description: 'Heneras colgantes, sustrato biodegradable NAKAI, arneses y cepillos.',
    image: arnesConejoImg
  }
];

function Home() {
  const { addToCart, recentlyAddedMap } = useCart();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useFadeUp(loading);

  useEffect(() => {
    let cancelled = false;
    const fetchActiveProducts = async () => {
      try {
        const snap = await getDocs(collection(db, 'products'));
        if (cancelled) return;
        const list = [];
        snap.forEach((docSnap) => {
          const data = docSnap.data();
          if (data.isActive !== false) {
            list.push({
              productId: docSnap.id,
              ...data,
              isActive: data.isActive ?? true
            });
          }
        });
        // Ordenar en cliente sin excluir documentos que no tengan createdAt
        list.sort((a, b) => {
          const dateA = a.createdAt || a.updatedAt || '';
          const dateB = b.createdAt || b.updatedAt || '';
          if (dateA && dateB) return String(dateB).localeCompare(String(dateA));
          if (dateB) return 1;
          if (dateA) return -1;
          return String(a.name || '').localeCompare(String(b.name || ''));
        });
        if (list.length === 0 && import.meta.env.DEV) {
          setProducts(MOCK_PRODUCTS);
        } else {
          setProducts(list);
        }
      } catch (err) {
        console.error('[Home] Error al cargar productos destacados:', err);
        if (!cancelled) {
          setProducts(import.meta.env.DEV ? MOCK_PRODUCTS : []);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchActiveProducts();
    return () => {
      cancelled = true;
    };
  }, []);

  // Sección 2: Novedades (isNew === true, o fallback a los más recientes)
  const explicitNew = products.filter((p) => p.isNew === true);
  const newArrivals = (explicitNew.length > 0 ? explicitNew : products).slice(0, 4);

  // Sección 3B: Paquetes en Firestore (isBundle === true o freeShipping === true o categoría paquetes)
  const firestoreBundles = products.filter(
    (p) =>
      p.isBundle === true ||
      p.freeShipping === true ||
      p.category === 'paquetes' ||
      p.category === 'packs_especiales'
  );

  // Sección 4: Promociones (isPromo === true)
  const promoProducts = products.filter((p) => p.isPromo === true);

  return (
    <main className="w-full bg-[#faf7fc] text-zinc-900">
      {/* =====================================================================
          SECCIÓN 1 — HERO COMERCIAL HÍBRIDO (TIPOGRAFÍA DE BLOQUE COMPACTA + BENTO rounded-[28px])
          ===================================================================== */}
      <section className="relative overflow-hidden border-b border-purple-200/60 bg-[#faf7fc]">
        {/* Capa ambiental translúcida general */}
        <div className="pointer-events-none absolute inset-0 opacity-70">
          <HeroScene />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Columna Izquierda: Tipografía de bloque compacta Wise/Refero + cápsulas + 3 badges */}
            <div className="lg:col-span-6 flex flex-col items-start text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#8e22bb]/25 bg-white/95 px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.16em] text-[#8e22bb] shadow-2xs mb-5">
                <span className="size-2 rounded-full bg-[#10b981]" />
                MR. RABBIT · Nutrición Botánica Especializada
              </div>

              <h1 className="tracking-tight leading-[0.85] font-black uppercase text-[#1e082b] text-[clamp(2.5rem,5vw,5rem)] mb-5">
                ALIMENTO BOTÁNICO REAL PARA{' '}
                <span className="text-[#8e22bb]">CONEJOS Y CUYOS</span>.
              </h1>

              <p className="text-sm sm:text-base text-zinc-600 leading-relaxed max-w-xl mb-7">
                Desde nuestra línea de{' '}
                <strong className="text-[#1e082b]">Conejina Clásica, Especial y Premium</strong>{' '}
                enriquecida con caléndula, rosa de castilla y manzanilla, hasta henos frescos de
                corte selecto y paquetes configurables con envío gratis.
              </p>

              {/* Cápsulas de botones */}
              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                <Button
                  asChild
                  size="lg"
                  className="rounded-full bg-[#8e22bb] hover:bg-[#771b9e] active:scale-[0.97] text-white px-7 text-sm font-extrabold uppercase tracking-wider gap-2 shadow-sm"
                >
                  <Link to="/catalogo" className="no-underline">
                    Explorar Catálogo
                    <ArrowRightIcon className="size-4" />
                  </Link>
                </Button>

                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="rounded-full px-7 text-sm font-extrabold uppercase tracking-wider border-zinc-300 bg-white/95 text-[#1e082b] hover:bg-emerald-50 hover:text-emerald-900 hover:border-[#10b981] active:scale-[0.97]"
                >
                  <a href="#paquetes" className="no-underline">
                    <TruckIcon className="size-4 text-[#10b981] mr-1.5" />
                    Paquetes Envío Gratis
                  </a>
                </Button>
              </div>

              {/* Tres badges de confianza alineados perfectamente abajo */}
              <div className="mt-8 pt-6 border-t border-purple-200/70 grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
                <div className="flex items-center gap-2.5 rounded-full border border-purple-200/80 bg-white/95 px-3.5 py-2 shadow-2xs">
                  <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[#10b981]">
                    <TruckIcon className="size-3.5" />
                  </div>
                  <div className="text-[11px] leading-tight">
                    <strong className="block text-[#1e082b] font-extrabold">
                      Envío gratis
                    </strong>
                    <span className="text-zinc-500">En paquetes</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-full border border-purple-200/80 bg-white/95 px-3.5 py-2 shadow-2xs">
                  <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-purple-50 text-[#8e22bb]">
                    <LeafIcon className="size-3.5" />
                  </div>
                  <div className="text-[11px] leading-tight">
                    <strong className="block text-[#1e082b] font-extrabold">100% natural</strong>
                    <span className="text-zinc-500">Sin conservadores</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-full border border-purple-200/80 bg-white/95 px-3.5 py-2 shadow-2xs">
                  <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-[#1e082b]">
                    <ShieldCheckIcon className="size-3.5" />
                  </div>
                  <div className="text-[11px] leading-tight">
                    <strong className="block text-[#1e082b] font-extrabold">Pago seguro</strong>
                    <span className="text-zinc-500">MercadoPago</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Columna Derecha: Bento Grid con bordes rounded-[28px] */}
            <div className="lg:col-span-6">
              <div
                id="mr-rabbit-hero-scene"
                data-scene-slot="hero-canvas"
                className="relative mx-auto w-full rounded-[28px] border border-purple-200/80 bg-[#faf7fc] p-4 sm:p-5 shadow-md overflow-hidden"
              >
                {/* Fondo ambiental ligero detrás del bento */}
                <div className="pointer-events-none absolute inset-0 z-0">
                  <HeroScene />
                </div>

                <div className="relative z-10 grid grid-cols-12 gap-3.5 items-stretch">
                  {/* Tarjeta Grande: Cruella con fondo lavanda suave y rounded-[28px] */}
                  <div className="col-span-12 sm:col-span-7 flex flex-col justify-between rounded-[28px] border border-purple-200/90 bg-[#f3e8ff] p-3.5 shadow-xs">
                    <div className="relative aspect-square w-full overflow-hidden rounded-[22px] bg-[#ead7ff]">
                      <img
                        src={cruellaImg}
                        alt="Cruella — Mascota Oficial MR. RABBIT"
                        loading="eager"
                        className="h-full w-full object-cover object-center"
                      />
                      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                        <Badge className="rounded-full bg-[#8e22bb] text-white text-[10px] font-black uppercase tracking-wider px-3 py-1 hover:bg-[#8e22bb]">
                          FÓRMULAS EXCLUSIVAS
                        </Badge>
                      </div>
                    </div>

                    <div className="pt-3.5 px-1 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#8e22bb] block">
                          LÍNEA CONEJINA MR. RABBIT
                        </span>
                        <p className="text-xs sm:text-sm font-extrabold text-[#1e082b] m-0">
                          Clásica · Especial · Premium Botánica
                        </p>
                      </div>
                      <a
                        href="#comparativa-conejinas"
                        className="rounded-full bg-white/90 px-3 py-1 text-xs font-extrabold text-[#8e22bb] hover:bg-white shrink-0 no-underline shadow-2xs"
                      >
                        Comparar →
                      </a>
                    </div>
                  </div>

                  {/* Tarjetas Laterales: Heno de Avena y Tubo Mix de Hierbas en tarjetas blancas rounded-[28px] con p-3 bg-white */}
                  <div className="col-span-12 sm:col-span-5 grid grid-cols-2 sm:grid-cols-1 gap-3.5">
                    <Link
                      to="/catalogo?categoria=alimento-conejos"
                      className="group flex flex-col justify-between rounded-[28px] border border-zinc-200/90 bg-white p-3 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-[#8e22bb]/50 hover:shadow-md no-underline"
                    >
                      <div className="relative aspect-square w-full overflow-hidden rounded-[20px] border border-zinc-100 bg-white p-3 mb-2">
                        <img
                          src={henoAvenaImg}
                          alt="Heno de Avena MR. RABBIT 1 kg"
                          loading="eager"
                          className="h-full w-full object-contain object-center transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                        <span className="absolute top-2.5 left-2.5 rounded-full bg-[#10b981] px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-white shadow-2xs">
                          CORTE FRESCO
                        </span>
                      </div>
                      <div className="px-1">
                        <p className="text-xs font-extrabold text-[#1e082b] group-hover:text-[#8e22bb] leading-snug m-0">
                          Heno de Avena MR. RABBIT 1 kg
                        </p>
                        <span className="text-xs font-black text-[#8e22bb] block mt-0.5">
                          $165.00 MXN
                        </span>
                      </div>
                    </Link>

                    <Link
                      to="/catalogo?categoria=snacks"
                      className="group flex flex-col justify-between rounded-[28px] border border-zinc-200/90 bg-white p-3 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-[#8e22bb]/50 hover:shadow-md no-underline"
                    >
                      <div className="relative aspect-square w-full overflow-hidden rounded-[20px] border border-zinc-100 bg-white p-3 mb-2">
                        <img
                          src={tuboParaRoerImg}
                          alt="Tubo Mix de Hierbas MR. RABBIT"
                          loading="eager"
                          className="h-full w-full object-contain object-center transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                        <span className="absolute top-2.5 left-2.5 rounded-full bg-[#8e22bb] px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-white shadow-2xs">
                          100% BOTÁNICO
                        </span>
                      </div>
                      <div className="px-1">
                        <p className="text-xs font-extrabold text-[#1e082b] group-hover:text-[#8e22bb] leading-snug m-0">
                          Tubo para Roer Mix de Hierbas
                        </p>
                        <span className="text-xs font-black text-[#8e22bb] block mt-0.5">
                          $115.00 MXN
                        </span>
                      </div>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECCIÓN 2 — NOVEDADES EN TIENDA (BENTO CARDS rounded-[28px] + p-3 bg-white)
          ===================================================================== */}
      <section data-fade-up className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-8 border-b border-zinc-200/80">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#8e22bb]/20 bg-white px-3.5 py-1 text-[11px] font-black uppercase tracking-[0.14em] text-[#8e22bb] mb-2.5">
              <SparklesIcon className="size-3.5 text-[#8e22bb]" />
              Recién llegados
            </div>
            <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#1e082b] m-0">
              Novedades en Tienda
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1 m-0">
              Incorporaciones recientes en alimento botánico, henos selectos y premios naturales.
            </p>
          </div>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="rounded-full border-zinc-300 bg-white font-bold text-[#1e082b] hover:border-[#8e22bb] hover:text-[#8e22bb] active:scale-[0.97] w-fit px-5"
          >
            <Link to="/catalogo" className="no-underline">
              Ver catálogo completo
              <ArrowRightIcon className="size-4 ml-1" />
            </Link>
          </Button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-88 rounded-[28px] border border-zinc-200 bg-white p-4 animate-pulse"
              />
            ))}
          </div>
        ) : newArrivals.length === 0 ? (
          <div className="rounded-[28px] border border-zinc-200 bg-white p-8 text-center shadow-2xs">
            <p className="text-sm text-zinc-600 m-0">
              Muy pronto publicaremos nuevos lanzamientos en nuestro catálogo.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {newArrivals.map((product) => {
              const isJustAdded = Boolean(recentlyAddedMap?.[product.productId]);
              return (
                <article
                  key={product.productId}
                  className="group flex flex-col justify-between overflow-hidden rounded-[28px] border border-zinc-200/90 bg-white p-4 shadow-2xs transition-all duration-200 hover:-translate-y-1 hover:border-[#8e22bb]/50 hover:shadow-md"
                >
                  <div>
                    <Link
                      to={`/producto/${product.productId}`}
                      className="relative block aspect-square w-full overflow-hidden rounded-[20px] border border-zinc-100 bg-white p-3 mb-3.5 no-underline"
                    >
                      <img
                        src={resolveProductImage(product)}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-contain object-center transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1">
                        <Badge className="rounded-full bg-[#8e22bb] text-white text-[10px] font-black uppercase tracking-wider hover:bg-[#8e22bb]">
                          NUEVO
                        </Badge>
                        {product.freeShipping && (
                          <Badge className="rounded-full bg-[#10b981] text-white text-[10px] font-black uppercase tracking-wider hover:bg-[#10b981]">
                            ENVÍO GRATIS
                          </Badge>
                        )}
                      </div>
                    </Link>

                    <div className="flex items-center justify-between gap-2 text-[10px] font-black uppercase tracking-wider text-zinc-400 mb-1">
                      <span className="text-[#8e22bb]">{product.category}</span>
                      <span>{product.petType}</span>
                    </div>

                    <h3 className="text-sm sm:text-base font-extrabold text-[#1e082b] leading-snug mb-1.5">
                      <Link
                        to={`/producto/${product.productId}`}
                        className="text-[#1e082b] hover:text-[#8e22bb] no-underline"
                      >
                        {product.name}
                      </Link>
                    </h3>

                    <p className="text-xs text-zinc-500 leading-relaxed line-clamp-2 mb-4">
                      {product.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
                        Precio
                      </span>
                      <span className="text-base font-black text-[#1e082b]">
                        ${Number(product.price || 0).toFixed(2)}{' '}
                        <span className="text-[11px] font-normal text-zinc-500">MXN</span>
                      </span>
                    </div>

                    {product.isBundle ? (
                      <Button
                        asChild
                        size="sm"
                        className="rounded-full bg-[#8e22bb] hover:bg-[#771b9e] active:scale-[0.97] text-white font-bold text-xs px-4"
                      >
                        <Link to={`/producto/${product.productId}`} className="no-underline">
                          Configurar
                        </Link>
                      </Button>
                    ) : product.stock > 0 ? (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => addToCart(product, 1)}
                        className={`rounded-full font-bold text-xs gap-1.5 px-4 active:scale-[0.97] transition-pill ${
                          isJustAdded
                            ? 'bg-[#10b981] hover:bg-[#10b981] text-white'
                            : 'bg-[#8e22bb] hover:bg-[#771b9e] text-white'
                        }`}
                      >
                        {isJustAdded ? (
                          <>
                            <CheckCircle2Icon className="size-3.5" />
                            ¡Agregado!
                          </>
                        ) : (
                          <>
                            <ShoppingBagIcon className="size-3.5" />
                            Agregar
                          </>
                        )}
                      </Button>
                    ) : (
                      <Badge variant="outline" className="rounded-full text-zinc-400">
                        Agotado
                      </Badge>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* =====================================================================
          SECCIÓN 3 — COMPARATIVA DE CONEJINAS + PAQUETES CON ENVÍO GRATIS
          ===================================================================== */}
      <section
        id="comparativa-conejinas"
        data-fade-up
        className="border-y border-zinc-200/90 bg-white py-14 lg:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Encabezado Comparativa */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-8 border-b border-zinc-200/80">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#8e22bb]/20 bg-[#faf7fc] px-3.5 py-1 text-[11px] font-black uppercase tracking-[0.14em] text-[#8e22bb] mb-2.5">
                <LeafIcon className="size-3.5 text-[#10b981]" />
                Nutrición por etapa
              </div>
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#1e082b] m-0">
                Comparativa de Fórmulas Conejina MR. RABBIT
              </h2>
              <p className="text-xs sm:text-sm text-zinc-500 mt-1 m-0">
                Elige el alimento base ideal según la edad, actividad y sensibilidad digestiva de tu
                conejo.
              </p>
            </div>

            <Button
              asChild
              variant="outline"
              size="sm"
              className="rounded-full border-zinc-300 bg-white font-bold text-[#1e082b] hover:border-[#8e22bb] hover:text-[#8e22bb] active:scale-[0.97] w-fit px-5"
            >
              <Link to="/catalogo?categoria=alimento-conejos" className="no-underline">
                Ver línea Conejina
                <ArrowRightIcon className="size-4 ml-1" />
              </Link>
            </Button>
          </div>

          {/* Tarjetas Comparativas con empaques reales en aspect-square + object-contain p-3 bg-white */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-14">
            {CONEJINA_FORMULAS.map((formula) => (
              <article
                key={formula.id}
                className={`group flex flex-col justify-between overflow-hidden rounded-[28px] border border-zinc-200/90 bg-white p-5 shadow-2xs transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${formula.borderHoverClass}`}
              >
                <div>
                  <div className="relative aspect-square w-full overflow-hidden rounded-[20px] border border-zinc-100 bg-white p-3 mb-4">
                    <img
                      src={formula.image}
                      alt={formula.name}
                      loading="lazy"
                      className="h-full w-full object-contain object-center transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[10px] font-black uppercase tracking-wider shadow-2xs ${formula.badgeClass}`}
                      >
                        <span className="size-1.5 rounded-full bg-white" />
                        {formula.badgeText}
                      </span>
                    </div>
                    <span className="absolute bottom-3 right-3 rounded-full bg-white/95 backdrop-blur-xs border border-zinc-200 px-3 py-1 text-xs font-black text-[#1e082b] shadow-2xs">
                      ${formula.priceRef.toFixed(2)} MXN · {formula.presentation}
                    </span>
                  </div>

                  <h3 className="text-xl font-black uppercase tracking-tight text-[#1e082b] mb-0.5">
                    {formula.name}
                  </h3>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#8e22bb] mb-3.5">
                    {formula.subtitle}
                  </p>

                  <div className="rounded-2xl bg-[#faf7fc] border border-purple-100 p-3.5 mb-4 space-y-2 text-xs">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400 block">
                        Ideal para
                      </span>
                      <span className="font-semibold text-zinc-800">{formula.idealFor}</span>
                    </div>
                    <div className="pt-2 border-t border-purple-100">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400 block">
                        Perfil nutricional
                      </span>
                      <span className="font-semibold text-zinc-800">{formula.proteinProfile}</span>
                    </div>
                    <div className="pt-2 border-t border-purple-100">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400 block">
                        Tipo de pellet
                      </span>
                      <span className="font-semibold text-zinc-800">{formula.pelletType}</span>
                    </div>
                  </div>

                  <ul className="space-y-2 text-xs text-zinc-600 list-none p-0 m-0 mb-5">
                    {formula.highlights.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <CheckCircle2Icon className="size-4 text-[#10b981] shrink-0 mt-0.5" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Button
                  asChild
                  variant="outline"
                  className="w-full rounded-full border-zinc-300 bg-white font-bold text-xs text-[#1e082b] hover:border-[#8e22bb] hover:bg-purple-50 hover:text-[#8e22bb] active:scale-[0.97]"
                >
                  <Link to="/catalogo?categoria=alimento-conejos" className="no-underline">
                    Ver {formula.name} en Catálogo
                    <ArrowRightIcon className="size-3.5 ml-1" />
                  </Link>
                </Button>
              </article>
            ))}
          </div>

          {/* Sub-bloque: Paquetes Configurables con Envío Gratis (#paquetes) */}
          <div
            id="paquetes"
            data-fade-up
            className="scroll-mt-20 rounded-[28px] border border-purple-200/80 bg-[#faf7fc] p-6 sm:p-8"
          >
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 mb-6 border-b border-purple-200/60">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-[#10b981]/30 px-3.5 py-1 text-[11px] font-black uppercase tracking-wider text-emerald-800 mb-2.5">
                  <TruckIcon className="size-3.5 text-[#10b981]" />
                  Envío Gratis Incluido
                </div>
                <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#1e082b] m-0">
                  Paquetes Configurables con Envío Gratis
                </h3>
                <p className="text-xs sm:text-sm text-zinc-600 mt-1 max-w-2xl m-0">
                  Elige tu paquete según la fórmula de Conejina que prefieras y personaliza tus
                  complementos de heno y snacks antes de agregarlo al carrito.
                </p>
              </div>

              <Button
                asChild
                variant="outline"
                size="sm"
                className="rounded-full border-zinc-300 bg-white font-bold text-[#1e082b] hover:border-[#8e22bb] hover:text-[#8e22bb] active:scale-[0.97] w-fit shrink-0 px-5"
              >
                <Link to="/catalogo?categoria=paquetes" className="no-underline">
                  Ver todos los paquetes
                  <ArrowRightIcon className="size-4 ml-1" />
                </Link>
              </Button>
            </div>

            {firestoreBundles.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {firestoreBundles.slice(0, 3).map((bundle) => (
                  <article
                    key={bundle.productId}
                    className="group flex flex-col justify-between overflow-hidden rounded-[28px] border border-zinc-200/90 bg-white p-4 shadow-2xs transition-all duration-200 hover:-translate-y-1 hover:border-[#8e22bb]/50 hover:shadow-md"
                  >
                    <div>
                      <Link
                        to={`/producto/${bundle.productId}`}
                        className="relative block aspect-square w-full overflow-hidden rounded-[20px] border border-zinc-100 bg-white p-3 mb-3.5 no-underline"
                      >
                        <img
                          src={resolveProductImage(bundle.imageUrl || conejinaEspecialImg)}
                          alt={bundle.name}
                          loading="lazy"
                          className="h-full w-full object-contain object-center transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                          <Badge className="rounded-full bg-[#10b981] text-white text-[10px] font-black uppercase tracking-wider hover:bg-[#10b981]">
                            <TruckIcon className="size-3 mr-1" />
                            ENVÍO GRATIS
                          </Badge>
                          {bundle.isBundle && (
                            <Badge className="rounded-full bg-[#8e22bb] text-white text-[10px] font-black uppercase tracking-wider hover:bg-[#8e22bb]">
                              CONFIGURABLE
                            </Badge>
                          )}
                        </div>
                      </Link>

                      <h4 className="text-lg font-extrabold text-[#1e082b] mb-1">
                        <Link
                          to={`/producto/${bundle.productId}`}
                          className="text-[#1e082b] hover:text-[#8e22bb] no-underline"
                        >
                          {bundle.name}
                        </Link>
                      </h4>
                      <p className="text-xs text-zinc-500 leading-relaxed mb-3.5 line-clamp-2">
                        {bundle.description}
                      </p>

                      {Array.isArray(bundle.bundleOptions) && bundle.bundleOptions.length > 0 && (
                        <div className="rounded-2xl bg-[#faf7fc] border border-purple-100 p-3 mb-4">
                          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#8e22bb] block mb-1.5">
                            Opciones que podrás elegir:
                          </span>
                          <ul className="space-y-1 text-xs text-zinc-700 list-none p-0 m-0">
                            {bundle.bundleOptions.map((opt) => (
                              <li key={opt.label} className="flex items-start gap-1.5">
                                <PackageIcon className="size-3.5 text-[#10b981] shrink-0 mt-0.5" />
                                <span>
                                  <strong className="text-[#1e082b]">{opt.label}:</strong>{' '}
                                  {Array.isArray(opt.choices) ? opt.choices.join(' / ') : ''}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#10b981] block">
                          Envío incluido
                        </span>
                        <span className="text-xl font-black text-[#1e082b]">
                          ${Number(bundle.price || 0).toFixed(2)}{' '}
                          <span className="text-xs font-normal text-zinc-500">MXN</span>
                        </span>
                      </div>

                      <Button
                        asChild
                        size="sm"
                        className="rounded-full bg-[#8e22bb] hover:bg-[#771b9e] active:scale-[0.97] text-white font-bold px-5"
                      >
                        <Link to={`/producto/${bundle.productId}`} className="no-underline">
                          Configurar Paquete
                        </Link>
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {REFERENCE_BUNDLES.map((pkg) => (
                  <article
                    key={pkg.id}
                    className="group flex flex-col justify-between overflow-hidden rounded-[28px] border border-zinc-200/90 bg-white p-4 shadow-2xs transition-all duration-200 hover:-translate-y-1 hover:border-[#8e22bb]/50 hover:shadow-md"
                  >
                    <div>
                      <Link
                        to="/catalogo?categoria=paquetes"
                        className="relative block aspect-square w-full overflow-hidden rounded-[20px] border border-zinc-100 bg-white p-3 mb-3.5 no-underline"
                      >
                        <img
                          src={pkg.image}
                          alt={pkg.name}
                          loading="lazy"
                          className="h-full w-full object-contain object-center transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                          <Badge className="rounded-full bg-[#10b981] text-white text-[10px] font-black uppercase tracking-wider hover:bg-[#10b981]">
                            <TruckIcon className="size-3 mr-1" />
                            ENVÍO GRATIS
                          </Badge>
                          <Badge className="rounded-full bg-[#8e22bb] text-white text-[10px] font-black uppercase tracking-wider hover:bg-[#8e22bb]">
                            CONFIGURABLE
                          </Badge>
                        </div>
                      </Link>

                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#8e22bb] block mb-1">
                        {pkg.formula}
                      </span>
                      <h4 className="text-lg font-extrabold text-[#1e082b] mb-1">{pkg.name}</h4>
                      <p className="text-xs text-zinc-500 leading-relaxed mb-3.5">
                        {pkg.description}
                      </p>

                      <div className="rounded-2xl bg-[#faf7fc] border border-purple-100 p-3 mb-4">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#8e22bb] block mb-1.5">
                          Configurable a tu gusto:
                        </span>
                        <ul className="space-y-1 text-xs text-zinc-700 list-none p-0 m-0">
                          {pkg.optionsPreview.map((opt) => (
                            <li key={opt} className="flex items-center gap-1.5">
                              <PackageIcon className="size-3.5 text-[#10b981] shrink-0" />
                              <span>{opt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#10b981] block">
                          Envío incluido
                        </span>
                        <span className="text-xl font-black text-[#1e082b]">
                          ${pkg.price.toFixed(2)}{' '}
                          <span className="text-xs font-normal text-zinc-500">MXN</span>
                        </span>
                      </div>

                      <Button
                        asChild
                        size="sm"
                        className="rounded-full bg-[#8e22bb] hover:bg-[#771b9e] active:scale-[0.97] text-white font-bold px-5"
                      >
                        <Link to="/catalogo?categoria=paquetes" className="no-underline">
                          Elegir Opciones
                        </Link>
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECCIÓN 4 — PROMOCIONES (TARJETAS COMERCIALES rounded-[28px] + OBJECT-CONTAIN)
          ===================================================================== */}
      <section data-fade-up className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-8 border-b border-zinc-200/80">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#8e22bb]/20 bg-white px-3.5 py-1 text-[11px] font-black uppercase tracking-[0.14em] text-[#8e22bb] mb-2.5">
              <TagIcon className="size-3.5 text-[#8e22bb]" />
              Promociones Especiales
            </div>
            <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#1e082b] m-0">
              Ofertas y Combos de Temporada
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1 m-0">
              Aprovecha precios especiales en alimento, henos selectos y premios naturales.
            </p>
          </div>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="rounded-full border-zinc-300 bg-white font-bold text-[#1e082b] hover:border-[#8e22bb] hover:text-[#8e22bb] active:scale-[0.97] w-fit px-5"
          >
            <Link to="/catalogo?promociones=1" className="no-underline">
              Ver promociones en catálogo
              <ArrowRightIcon className="size-4 ml-1" />
            </Link>
          </Button>
        </div>

        {promoProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {promoProducts.slice(0, 3).map((product) => {
              const isJustAdded = Boolean(recentlyAddedMap?.[product.productId]);
              return (
                <article
                  key={product.productId}
                  className="group flex flex-col justify-between overflow-hidden rounded-[28px] border border-zinc-200/90 bg-white p-4 shadow-2xs transition-all duration-200 hover:-translate-y-1 hover:border-[#8e22bb]/50 hover:shadow-md"
                >
                  <div>
                    <Link
                      to={`/producto/${product.productId}`}
                      className="relative block aspect-square w-full overflow-hidden rounded-[20px] border border-zinc-100 bg-white p-3 mb-3.5 no-underline"
                    >
                      <img
                        src={resolveProductImage(product)}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-contain object-center transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1">
                        <Badge className="rounded-full bg-[#8e22bb] text-white text-[10px] font-black uppercase tracking-wider hover:bg-[#8e22bb]">
                          PROMOCIÓN
                        </Badge>
                        {product.freeShipping && (
                          <Badge className="rounded-full bg-[#10b981] text-white text-[10px] font-black uppercase tracking-wider hover:bg-[#10b981]">
                            ENVÍO GRATIS
                          </Badge>
                        )}
                      </div>
                    </Link>

                    <div className="flex items-center justify-between gap-2 text-[10px] font-extrabold uppercase tracking-wider text-zinc-400 mb-1">
                      <span className="text-[#8e22bb]">{product.category}</span>
                      <span>{product.petType}</span>
                    </div>

                    <h3 className="text-base font-extrabold text-[#1e082b] leading-snug mb-1.5">
                      <Link
                        to={`/producto/${product.productId}`}
                        className="text-[#1e082b] hover:text-[#8e22bb] no-underline"
                      >
                        {product.name}
                      </Link>
                    </h3>

                    <p className="text-xs text-zinc-500 leading-relaxed line-clamp-2 mb-4">
                      {product.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
                        Precio promo
                      </span>
                      <span className="text-lg font-black text-[#1e082b]">
                        ${Number(product.price || 0).toFixed(2)}{' '}
                        <span className="text-xs font-normal text-zinc-500">MXN</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {!product.isBundle && product.stock > 0 && (
                        <Button
                          type="button"
                          size="sm"
                          variant={isJustAdded ? 'default' : 'outline'}
                          className={`rounded-full font-bold text-xs active:scale-[0.97] transition-pill ${
                            isJustAdded
                              ? 'bg-[#10b981] hover:bg-[#10b981] border-[#10b981] text-white'
                              : 'border-zinc-300 bg-white text-[#1e082b] hover:border-[#8e22bb] hover:text-[#8e22bb]'
                          }`}
                          onClick={() => addToCart(product, 1)}
                        >
                          {isJustAdded ? (
                            <>
                              <CheckCircle2Icon className="size-3.5" />
                              ¡Agregado!
                            </>
                          ) : (
                            'Agregar'
                          )}
                        </Button>
                      )}
                      <Button
                        asChild
                        size="sm"
                        className="rounded-full bg-[#8e22bb] hover:bg-[#771b9e] active:scale-[0.97] text-white font-bold text-xs px-4"
                      >
                        <Link to={`/producto/${product.productId}`} className="no-underline">
                          Ver detalle
                        </Link>
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-[28px] border border-zinc-200/90 bg-white p-6 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-extrabold text-[#1e082b] mb-1">
                ¿Buscas el mejor valor por tu compra?
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 m-0">
                Nuestros Paquetes Clásico ($450), Especial ($500) y Premium ($550) incluyen{' '}
                <strong className="text-[#10b981]">Envío Gratis</strong> y complementos
                personalizables.
              </p>
            </div>
            <Button
              asChild
              className="rounded-full bg-[#8e22bb] hover:bg-[#771b9e] active:scale-[0.97] text-white font-bold shrink-0 px-6"
            >
              <Link to="/catalogo?categoria=paquetes" className="no-underline">
                Explorar Paquetes con Envío Gratis
              </Link>
            </Button>
          </div>
        )}
      </section>

      {/* =====================================================================
          SECCIÓN 5 — EXPLORAR POR CATEGORÍA (rounded-[28px] + OBJECT-CONTAIN P-3 BG-WHITE)
          ===================================================================== */}
      <section data-fade-up className="mx-auto max-w-7xl px-4 pb-20 pt-2 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-8 border-b border-zinc-200/80">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#8e22bb]/20 bg-white px-3.5 py-1 text-[11px] font-black uppercase tracking-[0.14em] text-[#8e22bb] mb-2.5">
              <SparklesIcon className="size-3.5 text-[#8e22bb]" />
              Compra por departamento
            </div>
            <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#1e082b] m-0">
              Explorar por Categoría
            </h2>
          </div>

          <Link
            to="/catalogo"
            className="text-xs font-extrabold uppercase tracking-wider text-[#8e22bb] hover:underline inline-flex items-center gap-1 no-underline"
          >
            Ver todas las categorías
            <ArrowRightIcon className="size-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {EXPLORE_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              to={`/catalogo?categoria=${cat.slug}`}
              className="group flex flex-col justify-between overflow-hidden rounded-[28px] border border-zinc-200/90 bg-white p-3.5 shadow-2xs no-underline transition-all duration-200 hover:-translate-y-1 hover:border-[#8e22bb]/50 hover:shadow-md"
            >
              <div>
                <div className="aspect-square w-full overflow-hidden rounded-[20px] border border-zinc-100 bg-white p-3 mb-3.5">
                  <img
                    src={cat.image}
                    alt={cat.title}
                    loading="lazy"
                    className="h-full w-full object-contain object-center transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <h3 className="text-sm sm:text-base font-extrabold text-[#1e082b] group-hover:text-[#8e22bb] mb-1">
                  {cat.title}
                </h3>
                <p className="text-xs text-zinc-500 leading-relaxed mb-3">
                  {cat.description}
                </p>
              </div>

              <span className="inline-flex items-center justify-between pt-2.5 border-t border-zinc-100 text-xs font-bold text-[#8e22bb]">
                <span>Ver productos</span>
                <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

export default Home;
