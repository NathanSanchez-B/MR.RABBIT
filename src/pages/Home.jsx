import { resolveImage } from '../utils/resolveImage';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import {
  SparklesIcon,
  TruckIcon,
  PackageIcon,
  TagIcon,
  ArrowRightIcon,
  CheckCircle2Icon,
  LeafIcon,
  ShoppingBagIcon,
  Building2Icon
} from 'lucide-react';
import { db } from '../services/firebase';
import { useCart } from '../hooks/useCart';
import { useFadeUp } from '../hooks/useFadeUp';
import { usePageMeta } from '../hooks/usePageMeta';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MOCK_PRODUCTS, formatCategoryLabel } from '../data/mockProducts';
import { DEFAULT_HOME_SETTINGS, normalizeHomeSettings } from '../data/homeSettings';
import cruellaImg from '../assets/cruella.webp';
import conejinaClasicaImg from '../assets/conejina-clasica.webp';
import conejinaEspecialImg from '../assets/conejina-especial.webp';
import conejinaPremiumImg from '../assets/conejina-premium.webp';
import comparativaConejinasImg from '../assets/comparativa-conejinas.webp';
import pelletsAlfalfaImg from '../assets/pellets-alfalfa.webp';
import snackTartaPremiumImg from '../assets/snack-tarta-premium.webp';
import arnesConejoImg from '../assets/arnes-conejo.webp';

const CONEJINA_FORMULAS = [
  {
    id: 'clasica',
    name: 'Conejina Clásica',
    subtitle: 'Crecimiento y Energía',
    badgeText: 'Etiqueta Verde',
    priceRef: 185,
    presentation: '1 kg',
    image: conejinaClasicaImg,
    badgeClass: 'bg-[#10b981] text-white',
    accentBorder: 'border-emerald-200',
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
    subtitle: 'Mantenimiento Adulto',
    badgeText: 'Etiqueta Morada',
    priceRef: 210,
    presentation: '1 kg',
    image: conejinaEspecialImg,
    badgeClass: 'bg-[#8e22bb] text-white',
    accentBorder: 'border-purple-200',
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
    subtitle: 'Botánica Funcional',
    badgeText: 'Etiqueta Roja',
    priceRef: 250,
    presentation: '1 kg',
    image: conejinaPremiumImg,
    badgeClass: 'bg-rose-600 text-white',
    accentBorder: 'border-rose-200',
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
    matchKeyword: 'clásico',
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
    matchKeyword: 'especial',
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
    matchKeyword: 'premium',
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
    description: 'Pellets de alfalfa, mix botánico y nutrición para cuyos y hámsteres.',
    image: pelletsAlfalfaImg
  },
  {
    slug: 'snacks',
    title: 'Snacks y frutas',
    description: 'Flores botánicas, tartas herbales, fruta deshidratada y premios.',
    image: snackTartaPremiumImg
  },
  {
    slug: 'paquetes',
    title: 'Paquetes Envío Gratis',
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

function renderHighlightedHeroTitle(titleText) {
  const text = String(titleText || DEFAULT_HOME_SETTINGS.heroTitle);
  const match = text.match(/conejos y cuyos/i);
  if (!match || match.index == null) {
    return text;
  }
  const before = text.slice(0, match.index);
  const highlighted = match[0];
  const after = text.slice(match.index + highlighted.length);
  return (
    <>
      {before}
      <span className="text-[#8e22bb]">{highlighted}</span>
      {after}
    </>
  );
}

function renderHighlightedHeroSubtitle(subtitleText) {
  const text = String(subtitleText || DEFAULT_HOME_SETTINGS.heroSubtitle);
  const phrase = 'Conejina Clásica, Especial y Premium';
  const idx = text.indexOf(phrase);
  if (idx === -1) {
    return text;
  }
  return (
    <>
      {text.slice(0, idx)}
      <strong className="text-[#1e082b]">{phrase}</strong>
      {text.slice(idx + phrase.length)}
    </>
  );
}

function Home() {
  const { addToCart, recentlyAddedMap } = useCart();
  const [products, setProducts] = useState([]);
  const [homeSettings, setHomeSettings] = useState(() =>
    normalizeHomeSettings(DEFAULT_HOME_SETTINGS)
  );
  const [loading, setLoading] = useState(true);

  const fadeUpKey = `${loading}-${Object.values(homeSettings.sections).join(',')}`;
  useFadeUp(fadeUpKey);

  usePageMeta({
    title: 'Nutrición Botánica para Conejos y Cuyos',
    description:
      'Tienda especializada en alimentación botánica natural, Conejina Clásica, Especial y Premium, henos selectos y paquetes configurables con envío gratis en México.',
    path: '/'
  });

  useEffect(() => {
    let cancelled = false;
    const fetchHomeData = async () => {
      try {
        const [productsResult, settingsResult] = await Promise.allSettled([
          getDocs(collection(db, 'products')),
          getDoc(doc(db, 'settings', 'home'))
        ]);

        if (cancelled) return;

        if (settingsResult.status === 'fulfilled' && settingsResult.value.exists()) {
          setHomeSettings(normalizeHomeSettings(settingsResult.value.data()));
        }

        if (productsResult.status === 'fulfilled') {
          const snap = productsResult.value;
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
        } else {
          console.error('[Home] Error al cargar productos destacados:', productsResult.reason);
          setProducts(import.meta.env.DEV ? MOCK_PRODUCTS : []);
        }
      } catch (err) {
        console.error('[Home] Error al cargar portada:', err);
        if (!cancelled) {
          setProducts(import.meta.env.DEV ? MOCK_PRODUCTS : []);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchHomeData();
    return () => {
      cancelled = true;
    };
  }, []);

  // Sección 2: Novedades (isNew === true, o fallback a los más recientes)
  const explicitNew = products.filter((p) => p.isNew === true);
  const newArrivals = (explicitNew.length > 0 ? explicitNew : products).slice(0, 4);

  // Sección 3B: Paquetes configurables activos en Firestore (isBundle === true); respaldo estático solo si no hay ninguno
  const activeFirestoreBundles = products.filter((p) => p.isBundle === true);

  const displayBundles =
    activeFirestoreBundles.length > 0
      ? activeFirestoreBundles.map((bundle) => {
          const lowerName = String(bundle.name || '').toLowerCase();
          const matchedRef = REFERENCE_BUNDLES.find(
            (refPkg) =>
              lowerName.includes(refPkg.matchKeyword) ||
              lowerName.includes(refPkg.matchKeyword.replace('á', 'a'))
          );

          return {
            id: bundle.productId,
            href: `/producto/${bundle.productId}`,
            name: bundle.name,
            price: Number(bundle.price || 0),
            freeShipping: Boolean(bundle.freeShipping),
            formula: matchedRef?.formula || 'Paquete Configurable MR. RABBIT',
            imageSrc: resolveImage(bundle, bundle.name),
            description:
              bundle.description ||
              matchedRef?.description ||
              'Paquete configurable con opciones personalizables antes de agregar al carrito.',
            bundleOptions: Array.isArray(bundle.bundleOptions) ? bundle.bundleOptions : [],
            optionsPreview: matchedRef?.optionsPreview || [
              'Complementos personalizables al abrir el paquete'
            ],
            ctaLabel: 'Configurar Paquete'
          };
        })
      : REFERENCE_BUNDLES.map((refPkg) => ({
          id: refPkg.id,
          href: '/catalogo?categoria=paquetes',
          name: refPkg.name,
          price: refPkg.price,
          freeShipping: true,
          formula: refPkg.formula,
          imageSrc: refPkg.image,
          description: refPkg.description,
          bundleOptions: [],
          optionsPreview: refPkg.optionsPreview,
          ctaLabel: 'Elegir Opciones'
        }));

  // Sección 4: Promociones (isPromo === true)
  const promoProducts = products.filter((p) => p.isPromo === true);

  // Productos laterales del Hero Bento resueltos desde Firestore + respaldo MOCK_PRODUCTS
  const resolveHeroBentoProduct = (searchTerms, fallbackAssetFilename, defaultPrice) => {
    const combined = [...products, ...MOCK_PRODUCTS];
    const matched = combined.find((item) => {
      const normalized = String(item.name || '').toLowerCase();
      return searchTerms.some((term) => normalized.includes(term));
    });

    const rawImg = String(matched?.imageUrl || '').trim();
    const isDirectResolvable =
      rawImg.startsWith('http://') ||
      rawImg.startsWith('https://') ||
      rawImg.startsWith('data:') ||
      rawImg.startsWith('blob:') ||
      (rawImg.length > 0 && !rawImg.startsWith('/assets/'));

    return {
      ...(matched || {}),
      price: Number(matched?.price ?? defaultPrice),
      imageUrl: isDirectResolvable ? rawImg : fallbackAssetFilename
    };
  };

  const henoBentoProduct = resolveHeroBentoProduct(
    ['heno de avena', 'heno-avena'],
    'heno-avena.webp',
    165
  );
  const tuboBentoProduct = resolveHeroBentoProduct(
    ['tubo para roer', 'tubo mix', 'tubo-para-roer'],
    'tubo-para-roer.webp',
    115
  );

  return (
    <main className="w-full bg-white text-zinc-900 pb-24">
      {/* =====================================================================
          SECCIÓN 1 — HERO EDITORIAL + CRUELLA ORGÁNICA + BENTO DE 3 PRODUCTOS
          ===================================================================== */}
      <section className="relative border-b border-purple-100 bg-gradient-to-b from-[#faf7fc] to-white">
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-7 xl:gap-8 items-center">
            {/* Bloque Izquierdo: Titular condensado + párrafo + 2 botones CTA */}
            <div className="md:col-span-12 lg:col-span-5 flex flex-col items-start text-left min-w-0">
              <h1 className="text-[2.25rem] sm:text-5xl lg:text-[3.15rem] xl:text-[3.85rem] leading-[0.95] tracking-tight font-black uppercase text-[#1e082b] mb-4">
                {renderHighlightedHeroTitle(homeSettings.heroTitle)}
              </h1>

              <p className="text-sm xl:text-base text-zinc-600 leading-relaxed max-w-xl mb-6">
                {renderHighlightedHeroSubtitle(homeSettings.heroSubtitle)}
              </p>

              {/* Cápsulas de botones CTA */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
                <Button
                  asChild
                  size="lg"
                  className="min-h-[46px] rounded-full bg-[#8e22bb] hover:bg-[#771b9e] active:scale-[0.98] text-white px-5 xl:px-6 text-xs xl:text-sm font-extrabold uppercase tracking-wider gap-2 whitespace-nowrap"
                >
                  <Link to="/catalogo" className="no-underline">
                    Explorar Catálogo
                    <ArrowRightIcon className="size-4 shrink-0" />
                  </Link>
                </Button>

                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="min-h-[46px] rounded-full px-5 xl:px-6 text-xs xl:text-sm font-extrabold uppercase tracking-wider border-zinc-300 bg-white text-[#1e082b] hover:bg-emerald-50 hover:text-emerald-900 hover:border-[#10b981] active:scale-[0.98] whitespace-nowrap"
                >
                  {homeSettings.sections.paquetes ? (
                    <a href="#paquetes" className="no-underline">
                      <TruckIcon className="size-4 text-[#10b981] mr-1.5 shrink-0" />
                      Paquetes Envío Gratis
                    </a>
                  ) : (
                    <Link to="/catalogo?categoria=paquetes" className="no-underline">
                      <TruckIcon className="size-4 text-[#10b981] mr-1.5 shrink-0" />
                      Paquetes Envío Gratis
                    </Link>
                  )}
                </Button>
              </div>
            </div>

            {/* Imagen Editorial Central: Cruella integrada de forma orgánica (sin tarjeta, borde, badges ni pie) */}
            <div className="md:col-span-5 lg:col-span-3 min-w-0">
              <div className="relative overflow-hidden rounded-[28px]">
                <img
                  src={cruellaImg}
                  alt="Cruella — MR. RABBIT"
                  width={880}
                  height={1100}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="w-full max-h-[260px] md:max-h-[360px] lg:max-h-none lg:h-[380px] xl:h-[410px] object-cover object-top block"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#faf7fc]/75 via-[#faf7fc]/20 to-transparent"
                />
              </div>
            </div>

            {/* Bento Derecho: Exclusivamente los 3 productos reales con empaque sobre fondo blanco */}
            <div className="md:col-span-7 lg:col-span-4 min-w-0">
              <div className="mx-auto w-full rounded-[28px] border border-purple-200/70 bg-[#faf7fc] p-3 sm:p-3.5">
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3 items-stretch">
                  {/* Producto 1: Línea Conejina MR. RABBIT */}
                  <a
                    href="#comparativa-conejinas"
                    className="group col-span-2 flex flex-col justify-between rounded-[22px] border border-zinc-200/90 bg-white p-3 no-underline transition-colors duration-200 hover:border-[#8e22bb]/60"
                  >
                    <div className="relative h-40 sm:h-44 lg:h-40 xl:h-44 w-full overflow-hidden rounded-[16px] border border-zinc-100 bg-white">
                      <img
                        src={resolveImage('comparativa-conejinas.webp', 'Comparativa Conejinas')}
                        alt="Empaques Línea Conejina MR. RABBIT"
                        loading="eager"
                        decoding="async"
                        className="h-full w-full bg-white object-contain object-center p-3 transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <span className="absolute top-2 left-2 rounded-full bg-[#8e22bb] px-2.5 py-1 text-[10px] leading-none font-black uppercase tracking-wider text-white">
                        FÓRMULAS EXCLUSIVAS
                      </span>
                    </div>

                    <div className="pt-2.5 px-0.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#8e22bb] block truncate">
                          LÍNEA CONEJINA MR. RABBIT
                        </span>
                        <p className="text-xs font-extrabold text-[#1e082b] group-hover:text-[#8e22bb] m-0 truncate">
                          Clásica · Especial · Premium Botánica
                        </p>
                      </div>
                      <span className="rounded-full bg-[#faf7fc] border border-purple-200/80 px-2.5 py-1 text-[11px] font-extrabold text-[#8e22bb] group-hover:bg-purple-100/60 shrink-0 whitespace-nowrap">
                        Comparar &rarr;
                      </span>
                    </div>
                  </a>

                  {/* Producto 2: Heno de Avena MR. RABBIT 1 kg */}
                  <Link
                    to="/catalogo?categoria=alimento-conejos"
                    className="group col-span-1 flex flex-col justify-between rounded-[22px] border border-zinc-200/90 bg-white p-2.5 transition-colors duration-200 hover:border-[#8e22bb]/60 no-underline"
                  >
                    <div className="relative aspect-square w-full overflow-hidden rounded-[16px] border border-zinc-100 bg-white mb-2">
                      <img
                        src={resolveImage(
                          henoBentoProduct,
                          henoBentoProduct.name || 'Heno de Avena MR. RABBIT 1 kg'
                        )}
                        alt="Heno de Avena MR. RABBIT 1 kg"
                        loading="eager"
                        className="h-full w-full bg-white object-contain object-center p-3 transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <span className="absolute top-2 left-2 rounded-full bg-[#10b981] px-2 py-0.5 text-[9px] leading-none font-black uppercase tracking-wider text-white">
                        CORTE FRESCO
                      </span>
                    </div>
                    <div className="px-0.5">
                      <p className="text-xs font-extrabold text-[#1e082b] group-hover:text-[#8e22bb] leading-snug line-clamp-2 m-0">
                        Heno de Avena MR. RABBIT 1 kg
                      </p>
                      <span className="text-xs font-black text-[#8e22bb] block mt-1">
                        ${henoBentoProduct.price.toFixed(2)} MXN
                      </span>
                    </div>
                  </Link>

                  {/* Producto 3: Tubo para Roer Mix de Hierbas */}
                  <Link
                    to="/catalogo?categoria=snacks"
                    className="group col-span-1 flex flex-col justify-between rounded-[22px] border border-zinc-200/90 bg-white p-2.5 transition-colors duration-200 hover:border-[#8e22bb]/60 no-underline"
                  >
                    <div className="relative aspect-square w-full overflow-hidden rounded-[16px] border border-zinc-100 bg-white mb-2">
                      <img
                        src={resolveImage(
                          tuboBentoProduct,
                          tuboBentoProduct.name || 'Tubo para Roer Mix de Hierbas'
                        )}
                        alt="Tubo para Roer Mix de Hierbas"
                        loading="eager"
                        className="h-full w-full bg-white object-contain object-center p-3 transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <span className="absolute top-2 left-2 rounded-full bg-[#8e22bb] px-2 py-0.5 text-[9px] leading-none font-black uppercase tracking-wider text-white">
                        100% BOTÁNICO
                      </span>
                    </div>
                    <div className="px-0.5">
                      <p className="text-xs font-extrabold text-[#1e082b] group-hover:text-[#8e22bb] leading-snug line-clamp-2 m-0">
                        Tubo para Roer Mix de Hierbas
                      </p>
                      <span className="text-xs font-black text-[#8e22bb] block mt-1">
                        ${tuboBentoProduct.price.toFixed(2)} MXN
                      </span>
                    </div>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECCIÓN 2 — NOVEDADES EN TIENDA (2 COLUMNAS EN MÓVIL + TARJETAS COMPACTAS)
          ===================================================================== */}
      {homeSettings.sections.novedades && (
      <section data-fade-up className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 mb-7 border-b border-zinc-200/80">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#8e22bb]/20 bg-[#faf7fc] px-3 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-[#8e22bb] mb-2">
              <SparklesIcon className="size-3.5 text-[#8e22bb]" />
              Recién llegados
            </div>
            <h2 className="text-2xl sm:text-3xl font-black uppercase leading-[0.9] tracking-tight text-[#1e082b] m-0">
              Novedades en Tienda
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1.5 m-0">
              Incorporaciones recientes en alimento botánico, henos selectos y premios naturales.
            </p>
          </div>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="rounded-full border-zinc-300 bg-white font-bold text-[#1e082b] hover:border-[#8e22bb] hover:text-[#8e22bb] w-fit px-5"
          >
            <Link to="/catalogo" className="no-underline whitespace-nowrap">
              Ver catálogo completo
              <ArrowRightIcon className="size-4 ml-1" />
            </Link>
          </Button>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-72 sm:h-88 rounded-[22px] sm:rounded-[28px] border border-zinc-200 bg-zinc-50 p-2.5 sm:p-4 animate-pulse"
              />
            ))}
          </div>
        ) : newArrivals.length === 0 ? (
          <div className="rounded-[24px] border border-zinc-200 bg-zinc-50 p-8 text-center">
            <p className="text-sm text-zinc-600 m-0">
              Muy pronto publicaremos nuevos lanzamientos en nuestro catálogo.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {newArrivals.map((product) => {
              const isJustAdded = Boolean(recentlyAddedMap?.[product.productId]);
              return (
                <article
                  key={product.productId}
                  className="group flex flex-col justify-between overflow-hidden rounded-[22px] sm:rounded-[28px] border border-zinc-200/90 bg-white p-2.5 sm:p-4 transition-colors duration-200 hover:border-[#8e22bb]/50"
                >
                  <div>
                    <Link
                      to={`/producto/${product.productId}`}
                      className="relative block aspect-square w-full overflow-hidden rounded-[16px] sm:rounded-[20px] border border-zinc-100 bg-white p-3 mb-2.5 sm:mb-3 no-underline"
                    >
                      <img
                        src={resolveImage(product, product.name)}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-contain object-center transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                        <Badge className="rounded-full bg-[#8e22bb] text-white text-[9px] sm:text-[10px] font-black uppercase tracking-wider px-2 py-0.5 hover:bg-[#8e22bb]">
                          NUEVO
                        </Badge>
                        {product.freeShipping && (
                          <Badge className="rounded-full bg-[#10b981] text-white text-[9px] sm:text-[10px] font-black uppercase tracking-wider px-2 py-0.5 hover:bg-[#10b981]">
                            ENVÍO GRATIS
                          </Badge>
                        )}
                      </div>
                    </Link>

                    <div className="flex items-center justify-between gap-1 text-[10px] font-black uppercase tracking-wider text-zinc-400 mb-1">
                      <span className="text-[#8e22bb] truncate">
                        {formatCategoryLabel(product.category)}
                      </span>
                      <span className="shrink-0 hidden sm:inline">{product.petType}</span>
                    </div>

                    <h3 className="text-xs sm:text-sm font-extrabold text-[#1e082b] leading-snug line-clamp-2 min-h-[2.5rem] mb-2">
                      <Link
                        to={`/producto/${product.productId}`}
                        className="text-[#1e082b] hover:text-[#8e22bb] no-underline"
                      >
                        {product.name}
                      </Link>
                    </h3>
                  </div>

                  <div className="pt-2.5 border-t border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="leading-none">
                      <span className="text-sm sm:text-base font-black text-[#1e082b]">
                        ${Number(product.price || 0).toFixed(2)}
                      </span>{' '}
                      <span className="text-[10px] font-semibold text-zinc-500">MXN</span>
                    </div>

                    {product.isBundle ? (
                      <Button
                        asChild
                        size="sm"
                        className="h-auto rounded-full bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold text-xs px-3 py-1.5 w-full sm:w-auto"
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
                        className={`h-auto rounded-full font-bold text-xs gap-1 px-3 py-1.5 w-full sm:w-auto active:scale-[0.97] ${
                          isJustAdded
                            ? 'bg-[#10b981] hover:bg-[#10b981] text-white'
                            : 'bg-[#8e22bb] hover:bg-[#771b9e] text-white'
                        }`}
                      >
                        {isJustAdded ? (
                          <>
                            <CheckCircle2Icon className="size-3.5 shrink-0" />
                            ¡Listo!
                          </>
                        ) : (
                          <>
                            <ShoppingBagIcon className="size-3.5 shrink-0" />
                            Agregar
                          </>
                        )}
                      </Button>
                    ) : (
                      <Badge variant="outline" className="rounded-full text-zinc-400 w-fit">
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
      )}

      {/* =====================================================================
          SECCIÓN 3 — BANDA LAVANDA (#f7f2fa): COMPARATIVA DE CONEJINAS + PAQUETES
          ===================================================================== */}
      {(homeSettings.sections.comparativa || homeSettings.sections.paquetes) && (
      <section
        id="comparativa-conejinas"
        data-fade-up
        className="border-y border-purple-200/70 bg-[#f7f2fa] py-12 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Panel blanco elevado de Comparativa de Conejinas */}
          {homeSettings.sections.comparativa && (
          <div className="rounded-[28px] bg-white p-5 sm:p-8 shadow-[0_6px_20px_rgba(0,0,0,0.08)] border border-purple-100/80">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 mb-6 border-b border-zinc-200/80">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-[#8e22bb]/20 bg-[#f7f2fa] px-3 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-[#8e22bb] mb-2">
                  <LeafIcon className="size-3.5 text-[#10b981]" />
                  Nutrición por etapa
                </div>
                <h2 className="text-2xl sm:text-3xl font-black uppercase leading-[0.9] tracking-tight text-[#1e082b] m-0">
                  Comparativa de Conejinas MR. RABBIT
                </h2>
                <p className="text-xs sm:text-sm text-zinc-500 mt-1.5 m-0">
                  Elige el alimento base ideal según la edad, actividad y sensibilidad digestiva de
                  tu conejo.
                </p>
              </div>

              <Button
                asChild
                variant="outline"
                size="sm"
                className="rounded-full border-zinc-300 bg-white font-bold text-[#1e082b] hover:border-[#8e22bb] hover:text-[#8e22bb] w-fit px-5"
              >
                <Link to="/catalogo?categoria=alimento-conejos" className="no-underline whitespace-nowrap">
                  Ver línea Conejina
                  <ArrowRightIcon className="size-4 ml-1" />
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {CONEJINA_FORMULAS.map((formula) => (
                <article
                  key={formula.id}
                  className={`flex flex-col justify-between rounded-[24px] border ${formula.accentBorder} bg-[#fcfafd] p-4 sm:p-5`}
                >
                  <div>
                    <div className="relative aspect-square w-full overflow-hidden rounded-[18px] border border-zinc-100 bg-white p-3 mb-4">
                      <img
                        src={formula.image}
                        alt={formula.name}
                        loading="lazy"
                        className="h-full w-full object-contain object-center"
                      />
                      <span
                        className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${formula.badgeClass}`}
                      >
                        {formula.badgeText}
                      </span>
                      <span className="absolute bottom-2.5 right-2.5 rounded-full bg-white border border-zinc-200 px-2.5 py-1 text-xs font-black text-[#1e082b]">
                        ${formula.priceRef.toFixed(0)} MXN · {formula.presentation}
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-black uppercase leading-tight tracking-tight text-[#1e082b] mb-0.5">
                      {formula.name}
                    </h3>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#8e22bb] mb-3">
                      {formula.subtitle}
                    </p>

                    <dl className="rounded-2xl bg-white border border-zinc-200/80 p-3 mb-4 space-y-2 text-xs m-0">
                      <div>
                        <dt className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400">
                          Ideal para
                        </dt>
                        <dd className="font-semibold text-zinc-800 m-0">{formula.idealFor}</dd>
                      </div>
                      <div className="pt-2 border-t border-zinc-100">
                        <dt className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400">
                          Perfil nutricional
                        </dt>
                        <dd className="font-semibold text-zinc-800 m-0">{formula.proteinProfile}</dd>
                      </div>
                      <div className="pt-2 border-t border-zinc-100">
                        <dt className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400">
                          Tipo de pellet
                        </dt>
                        <dd className="font-semibold text-zinc-800 m-0">{formula.pelletType}</dd>
                      </div>
                    </dl>

                    <ul className="space-y-1.5 text-xs text-zinc-600 list-none p-0 m-0 mb-4">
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
                    className="w-full min-h-[42px] rounded-full border-zinc-300 bg-white font-bold text-xs text-[#1e082b] hover:border-[#8e22bb] hover:bg-purple-50 hover:text-[#8e22bb]"
                  >
                    <Link to="/catalogo?categoria=alimento-conejos" className="no-underline">
                      Ver {formula.name}
                      <ArrowRightIcon className="size-3.5 ml-1" />
                    </Link>
                  </Button>
                </article>
              ))}
            </div>
          </div>
          )}

          {/* Paquetes Configurables activos en Firestore */}
          {homeSettings.sections.paquetes && (
          <div id="paquetes" className="scroll-mt-20">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 mb-7 border-b border-purple-200/70">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-[#10b981]/30 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-emerald-800 mb-2">
                  <TruckIcon className="size-3.5 text-[#10b981]" />
                  Envío Gratis Incluido
                </div>
                <h2 className="text-2xl sm:text-3xl font-black uppercase leading-[0.9] tracking-tight text-[#1e082b] m-0">
                  Paquetes Configurables
                </h2>
                <p className="text-xs sm:text-sm text-zinc-600 mt-1.5 max-w-2xl m-0">
                  Elige tu paquete y personaliza tus complementos de heno y snacks antes de
                  agregarlo al carrito.
                </p>
              </div>

              <Button
                asChild
                variant="outline"
                size="sm"
                className="rounded-full border-zinc-300 bg-white font-bold text-[#1e082b] hover:border-[#8e22bb] hover:text-[#8e22bb] w-fit shrink-0 px-5"
              >
                <Link to="/catalogo?categoria=paquetes" className="no-underline whitespace-nowrap">
                  Ver todos los paquetes
                  <ArrowRightIcon className="size-4 ml-1" />
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {displayBundles.map((pkg) => (
                <article
                  key={pkg.id}
                  className="group flex flex-col justify-between overflow-hidden rounded-[28px] border border-zinc-200/90 bg-white p-4 transition-colors duration-200 hover:border-[#8e22bb]/50"
                >
                  <div>
                    <Link
                      to={pkg.href}
                      className="relative block aspect-square w-full overflow-hidden rounded-[20px] border border-zinc-100 bg-white p-3 mb-3.5 no-underline"
                    >
                      <img
                        src={pkg.imageSrc}
                        alt={pkg.name}
                        loading="lazy"
                        className="h-full w-full object-contain object-center transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                        {pkg.freeShipping && (
                          <Badge className="rounded-full bg-[#10b981] text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 hover:bg-[#10b981]">
                            <TruckIcon className="size-3 mr-1" />
                            ENVÍO GRATIS
                          </Badge>
                        )}
                        <Badge className="rounded-full bg-[#8e22bb] text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 hover:bg-[#8e22bb]">
                          CONFIGURABLE
                        </Badge>
                      </div>
                    </Link>

                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#8e22bb] block mb-1">
                      {pkg.formula}
                    </span>
                    <h3 className="text-lg font-extrabold text-[#1e082b] mb-1">
                      <Link
                        to={pkg.href}
                        className="text-[#1e082b] hover:text-[#8e22bb] no-underline"
                      >
                        {pkg.name}
                      </Link>
                    </h3>
                    <p className="text-xs text-zinc-500 leading-relaxed mb-3.5 line-clamp-2">
                      {pkg.description}
                    </p>

                    <div className="rounded-2xl bg-[#faf7fc] border border-purple-100 p-3 mb-4">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#8e22bb] block mb-1.5">
                        Personalizable al comprar:
                      </span>
                      {pkg.bundleOptions.length > 0 ? (
                        <ul className="space-y-1 text-xs text-zinc-700 list-none p-0 m-0">
                          {pkg.bundleOptions.map((opt) => (
                            <li key={opt.label} className="flex items-start gap-1.5">
                              <PackageIcon className="size-3.5 text-[#10b981] shrink-0 mt-0.5" />
                              <span>
                                <strong className="text-[#1e082b]">{opt.label}:</strong>{' '}
                                {Array.isArray(opt.choices) ? opt.choices.join(' / ') : ''}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <ul className="space-y-1 text-xs text-zinc-700 list-none p-0 m-0">
                          {pkg.optionsPreview.map((opt) => (
                            <li key={opt} className="flex items-center gap-1.5">
                              <PackageIcon className="size-3.5 text-[#10b981] shrink-0" />
                              <span>{opt}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#10b981] block">
                        {pkg.freeShipping ? 'Envío incluido' : 'Paquete configurable'}
                      </span>
                      <span className="text-lg sm:text-xl font-black text-[#1e082b]">
                        ${pkg.price.toFixed(0)}{' '}
                        <span className="text-xs font-normal text-zinc-500">MXN</span>
                      </span>
                    </div>

                    <Button
                      asChild
                      size="sm"
                      className="min-h-[40px] rounded-full bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold text-xs px-4"
                    >
                      <Link to={pkg.href} className="no-underline whitespace-nowrap">
                        {pkg.ctaLabel}
                      </Link>
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          </div>
          )}
        </div>
      </section>
      )}

      {/* =====================================================================
          SECCIÓN 4 — PROMOCIONES (UNIFICADA CON NOVEDADES: 2 COLS EN MÓVIL)
          ===================================================================== */}
      <section data-fade-up className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 mb-7 border-b border-zinc-200/80">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#8e22bb]/20 bg-[#faf7fc] px-3 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-[#8e22bb] mb-2">
              <TagIcon className="size-3.5 text-[#8e22bb]" />
              Promociones Especiales
            </div>
            <h2 className="text-2xl sm:text-3xl font-black uppercase leading-[0.9] tracking-tight text-[#1e082b] m-0">
              Promociones de Temporada
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1.5 m-0">
              Aprovecha precios especiales en alimento, henos selectos y premios naturales.
            </p>
          </div>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="rounded-full border-zinc-300 bg-white font-bold text-[#1e082b] hover:border-[#8e22bb] hover:text-[#8e22bb] w-fit px-5"
          >
            <Link to="/catalogo?promociones=1" className="no-underline whitespace-nowrap">
              Ver promociones
              <ArrowRightIcon className="size-4 ml-1" />
            </Link>
          </Button>
        </div>

        {promoProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-6">
            {promoProducts.slice(0, 3).map((product) => {
              const isJustAdded = Boolean(recentlyAddedMap?.[product.productId]);
              return (
                <article
                  key={product.productId}
                  className="group flex flex-col justify-between overflow-hidden rounded-[22px] sm:rounded-[28px] border border-zinc-200/90 bg-white p-2.5 sm:p-4 transition-colors duration-200 hover:border-[#8e22bb]/50"
                >
                  <div>
                    <Link
                      to={`/producto/${product.productId}`}
                      className="relative block aspect-square w-full overflow-hidden rounded-[16px] sm:rounded-[20px] border border-zinc-100 bg-white p-3 mb-2.5 sm:mb-3 no-underline"
                    >
                      <img
                        src={resolveImage(product, product.name)}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-contain object-center transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                        <Badge className="rounded-full bg-[#8e22bb] text-white text-[9px] sm:text-[10px] font-black uppercase tracking-wider px-2 py-0.5 hover:bg-[#8e22bb]">
                          PROMO
                        </Badge>
                        {product.freeShipping && (
                          <Badge className="rounded-full bg-[#10b981] text-white text-[9px] sm:text-[10px] font-black uppercase tracking-wider px-2 py-0.5 hover:bg-[#10b981]">
                            ENVÍO GRATIS
                          </Badge>
                        )}
                      </div>
                    </Link>

                    <div className="flex items-center justify-between gap-1 text-[10px] font-black uppercase tracking-wider text-zinc-400 mb-1">
                      <span className="text-[#8e22bb] truncate">
                        {formatCategoryLabel(product.category)}
                      </span>
                      <span className="shrink-0 hidden sm:inline">{product.petType}</span>
                    </div>

                    <h3 className="text-xs sm:text-sm font-extrabold text-[#1e082b] leading-snug line-clamp-2 min-h-[2.5rem] mb-2">
                      <Link
                        to={`/producto/${product.productId}`}
                        className="text-[#1e082b] hover:text-[#8e22bb] no-underline"
                      >
                        {product.name}
                      </Link>
                    </h3>
                  </div>

                  <div className="pt-2.5 border-t border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="leading-none">
                      <span className="text-sm sm:text-base font-black text-[#1e082b]">
                        ${Number(product.price || 0).toFixed(2)}
                      </span>{' '}
                      <span className="text-[10px] font-semibold text-zinc-500">MXN</span>
                    </div>

                    {product.isBundle ? (
                      <Button
                        asChild
                        size="sm"
                        className="h-auto rounded-full bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold text-xs px-3 py-1.5 w-full sm:w-auto"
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
                        className={`h-auto rounded-full font-bold text-xs gap-1 px-3 py-1.5 w-full sm:w-auto active:scale-[0.97] ${
                          isJustAdded
                            ? 'bg-[#10b981] hover:bg-[#10b981] text-white'
                            : 'bg-[#8e22bb] hover:bg-[#771b9e] text-white'
                        }`}
                      >
                        {isJustAdded ? (
                          <>
                            <CheckCircle2Icon className="size-3.5 shrink-0" />
                            ¡Listo!
                          </>
                        ) : (
                          <>
                            <ShoppingBagIcon className="size-3.5 shrink-0" />
                            Agregar
                          </>
                        )}
                      </Button>
                    ) : (
                      <Badge variant="outline" className="rounded-full text-zinc-400 w-fit">
                        Agotado
                      </Badge>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-[28px] border border-zinc-200/90 bg-[#faf7fc] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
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
              className="rounded-full bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold shrink-0 px-6"
            >
              <Link to="/catalogo?categoria=paquetes" className="no-underline">
                Explorar Paquetes
              </Link>
            </Button>
          </div>
        )}
      </section>

      {/* =====================================================================
          SECCIÓN 5 — EXPLORAR POR CATEGORÍA (BENTO rounded-[28px])
          ===================================================================== */}
      {homeSettings.sections.categorias && (
      <section data-fade-up className="mx-auto max-w-7xl px-4 pt-2 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 mb-7 border-b border-zinc-200/80">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#8e22bb]/20 bg-[#faf7fc] px-3 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-[#8e22bb] mb-2">
              <SparklesIcon className="size-3.5 text-[#8e22bb]" />
              Compra por departamento
            </div>
            <h2 className="text-2xl sm:text-3xl font-black uppercase leading-[0.9] tracking-tight text-[#1e082b] m-0">
              Explorar por Categoría
            </h2>
          </div>

          <Link
            to="/catalogo"
            className="text-xs font-extrabold uppercase tracking-wider text-[#8e22bb] hover:underline inline-flex items-center gap-1 no-underline whitespace-nowrap"
          >
            Ver todas las categorías
            <ArrowRightIcon className="size-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-5">
          {EXPLORE_CATEGORIES.map((cat, idx) => (
            <Link
              key={cat.slug}
              to={`/catalogo?categoria=${cat.slug}`}
              className={`group flex flex-col justify-between overflow-hidden rounded-[28px] border border-zinc-200/90 bg-white p-3 sm:p-3.5 no-underline transition-colors duration-200 hover:border-[#8e22bb]/50 ${
                idx === EXPLORE_CATEGORIES.length - 1 ? 'col-span-2 lg:col-span-1' : ''
              }`}
            >
              <div>
                <div className="aspect-square w-full overflow-hidden rounded-[20px] border border-zinc-100 bg-white p-3 mb-3">
                  <img
                    src={cat.image}
                    alt={cat.title}
                    loading="lazy"
                    className="h-full w-full object-contain object-center transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <h3 className="text-xs sm:text-sm font-extrabold text-[#1e082b] group-hover:text-[#8e22bb] mb-1">
                  {cat.title}
                </h3>
                <p className="text-[11px] sm:text-xs text-zinc-500 leading-relaxed line-clamp-2 mb-2.5">
                  {cat.description}
                </p>
              </div>

              <span className="inline-flex items-center justify-between pt-2 border-t border-zinc-100 text-xs font-bold text-[#8e22bb]">
                <span>Ver productos</span>
                <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>
      )}
      {/* =====================================================================
          SECCIÓN 6 — BANNER B2B PROVEEDORES / VENTA AL POR MAYOR
          ===================================================================== */}
      {homeSettings.sections.mayoreoBanner && (
      <section data-fade-up className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="rounded-[28px] border border-purple-200/80 bg-[#faf7fc] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-3.5 max-w-2xl">
            <div className="hidden sm:flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white border border-purple-200/80 text-[#8e22bb]">
              <Building2Icon className="size-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-[#1e082b] tracking-tight m-0">
                ¿Tienes veterinaria, tienda de mascotas o buscas distribuir MR. RABBIT?
              </h2>
              <p className="text-xs sm:text-sm text-zinc-600 mt-1 m-0">
                Precios preferenciales por volumen, facturación disponible y envíos consolidados en
                Chihuahua y toda la República Mexicana.
              </p>
            </div>
          </div>

          <Button
            asChild
            className="min-h-[44px] rounded-full bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold text-xs sm:text-sm px-6 shrink-0 gap-2"
          >
            <Link to="/mayoreo" className="no-underline whitespace-nowrap">
              Ir a sección de Proveedores / Mayoreo
              <ArrowRightIcon className="size-4 shrink-0" />
            </Link>
          </Button>
        </div>
      </section>
      )}
    </main>
  );
}

export default Home;
