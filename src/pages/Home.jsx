import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, query, where } from 'firebase/firestore';
import {
  SparklesIcon,
  TruckIcon,
  PackageIcon,
  TagIcon,
  ArrowRightIcon,
  CheckCircle2Icon,
  LeafIcon,
  ShieldCheckIcon
} from 'lucide-react';
import { db } from '../services/firebase';
import { useCart } from '../hooks/useCart';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MOCK_PRODUCTS } from './Catalog';
import cruellaImg from '../assets/cruella.jpg';
import c2Img from '../assets/c2.jpg';
import c3Img from '../assets/c3.jpg';
import c4Img from '../assets/c4.jpg';
import c5Img from '../assets/c5.jpg';
import c10Img from '../assets/c10.jpg';

const CONEJINA_FORMULAS = [
  {
    id: 'clasica',
    name: 'Conejina Clásica',
    subtitle: 'Fórmula Crecimiento y Energética',
    badgeText: 'Etiqueta Verde',
    accentBorder: 'border-emerald-500/40',
    accentBg: 'bg-emerald-50/70',
    badgeClass: 'bg-emerald-600 text-white',
    dotClass: 'bg-emerald-600',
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
    accentBorder: 'border-purple-500/50',
    accentBg: 'bg-purple-50/70',
    badgeClass: 'bg-primary text-white',
    dotClass: 'bg-primary',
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
    accentBorder: 'border-rose-500/40',
    accentBg: 'bg-rose-50/70',
    badgeClass: 'bg-rose-600 text-white',
    dotClass: 'bg-rose-600',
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
    tone: 'border-emerald-200 bg-emerald-50/30',
    description:
      'Incluye base de Conejina Clásica + complementos de heno y snack a elegir en el configurador.',
    optionsPreview: ['Complemento 1 kg a elegir', 'Snack natural a elegir']
  },
  {
    id: 'paquete-especial',
    name: 'Paquete Especial',
    price: 500,
    formula: 'Base Conejina Especial (Morada)',
    tone: 'border-purple-200 bg-purple-50/30',
    description:
      'Incluye base de Conejina Especial de pellet delgado + heno selecto y premio botánico configurable.',
    optionsPreview: ['Complemento 1 kg a elegir', 'Snack floral o frutal a elegir']
  },
  {
    id: 'paquete-premium',
    name: 'Paquete Premium',
    price: 550,
    formula: 'Base Conejina Premium Botánica (Roja)',
    tone: 'border-rose-200 bg-rose-50/30',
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
    image: c2Img
  },
  {
    slug: 'alimento-roedores',
    title: 'Alimento para roedores',
    description: 'Nutrición especializada con Vitamina C para cuyos y mezclas para hámsteres.',
    image: c10Img
  },
  {
    slug: 'snacks',
    title: 'Snacks y frutas',
    description: 'Flores botánicas, fruta deshidratada y premios naturales para enriquecimiento.',
    image: c3Img
  },
  {
    slug: 'paquetes',
    title: 'Paquetes con Envío Gratis',
    description: 'Combos configurables a tu medida con envío sin costo incluido.',
    image: c4Img
  },
  {
    slug: 'accesorios',
    title: 'Accesorios y hábitat',
    description: 'Higiene, sustratos seguros, comederos, bebederos y juguetes para roer.',
    image: c5Img
  }
];

function Home() {
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const fetchActiveProducts = async () => {
      try {
        const q = query(collection(db, 'products'), where('isActive', '==', true));
        const snap = await getDocs(q);
        if (cancelled) return;
        const list = [];
        snap.forEach((docSnap) => {
          list.push({ productId: docSnap.id, ...docSnap.data() });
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
    <main className="w-full bg-[#fbfbfd] text-zinc-800">
      {/* =====================================================================
          SECCIÓN 1 — PORTADA / HERO
          ===================================================================== */}
      <section className="relative overflow-hidden border-b border-zinc-200/80 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Columna Editorial + CTAs */}
            <div className="lg:col-span-7 flex flex-col items-start text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-purple-50 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-primary mb-5">
                <LeafIcon className="size-3.5" />
                MR. RABBIT · Nutrición Botánica Especializada
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight text-zinc-950 leading-[1.08] mb-5">
                Alimento formulado con botánicos reales para{' '}
                <span className="text-primary">conejos y cuyos</span>.
              </h1>

              <p className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-2xl mb-8">
                Desde nuestra línea de <strong>Conejina Clásica, Especial y Premium</strong> enriquecida con
                caléndula, rosa de castilla y manzanilla, hasta henos frescos y paquetes configurables con
                envío gratis.
              </p>

              <div className="flex flex-wrap items-center gap-3.5">
                <Button asChild size="lg" className="rounded-xl px-6 text-sm font-bold gap-2">
                  <Link to="/catalogo" className="no-underline">
                    Explorar Catálogo
                    <ArrowRightIcon className="size-4" />
                  </Link>
                </Button>

                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="rounded-xl px-6 text-sm font-bold border-zinc-300 text-zinc-900 hover:bg-purple-50 hover:text-primary hover:border-purple-300"
                >
                  <a href="#comparativa-conejinas" className="no-underline">
                    Ver Conejinas y Paquetes
                  </a>
                </Button>
              </div>

              {/* Puntos de confianza */}
              <div className="mt-9 pt-6 border-t border-zinc-200/80 grid grid-cols-1 sm:grid-cols-3 gap-4 w-full text-xs text-zinc-600">
                <div className="flex items-center gap-2">
                  <TruckIcon className="size-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong>Envío Gratis</strong> en paquetes configurables
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <LeafIcon className="size-4 text-primary shrink-0" />
                  <span>
                    <strong>100% Natural</strong> sin conservadores artificiales
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheckIcon className="size-4 text-zinc-900 shrink-0" />
                  <span>
                    <strong>Pago Seguro</strong> con MercadoPago
                  </span>
                </div>
              </div>
            </div>

            {/* Contenedor preparado para escena / canvas visual sin bloquear renderizado móvil */}
            <div className="lg:col-span-5">
              <div
                id="mr-rabbit-hero-scene"
                data-scene-slot="hero-canvas"
                className="relative mx-auto w-full max-w-md lg:max-w-none aspect-[4/3] sm:aspect-[5/4] rounded-3xl border border-zinc-200/90 bg-zinc-100 overflow-hidden shadow-xl"
              >
                <img
                  src={cruellaImg}
                  alt="Conejo MR. RABBIT"
                  loading="eager"
                  className="h-full w-full object-cover object-center"
                />
                <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/40 bg-zinc-950/75 backdrop-blur-md p-4 text-white">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-purple-300 block">
                        Fórmulas Exclusivas
                      </span>
                      <p className="text-sm font-bold m-0">
                        Clásica · Especial · Premium Botánica
                      </p>
                    </div>
                    <Badge className="bg-emerald-500 text-zinc-950 font-bold hover:bg-emerald-500">
                      Envío Gratis en Paquetes
                    </Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECCIÓN 2 — NOVEDADES (RECIÉN LLEGADOS)
          ===================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-primary mb-1.5">
              <SparklesIcon className="size-3.5" />
              Recién llegados
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 tracking-tight m-0">
              Novedades en Tienda
            </h2>
          </div>
          <Link
            to="/catalogo"
            className="text-sm font-bold text-primary hover:underline inline-flex items-center gap-1 no-underline"
          >
            Ver catálogo completo
            <ArrowRightIcon className="size-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-80 rounded-2xl border border-zinc-200 bg-white p-4 animate-pulse"
              />
            ))}
          </div>
        ) : newArrivals.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center">
            <p className="text-sm text-zinc-600 m-0">
              Muy pronto publicaremos nuevos lanzamientos en nuestro catálogo.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map((product) => (
              <article
                key={product.productId}
                className="group flex flex-col justify-between rounded-2xl border border-zinc-200/90 bg-white p-4 transition-all hover:border-purple-300 hover:shadow-md"
              >
                <div>
                  <Link
                    to={`/producto/${product.productId}`}
                    className="relative block aspect-square w-full overflow-hidden rounded-xl bg-zinc-100 mb-3.5 no-underline"
                  >
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1">
                      <Badge className="bg-primary text-white text-[10px] font-bold">
                        Novedad
                      </Badge>
                      {product.freeShipping && (
                        <Badge className="bg-emerald-600 text-white text-[10px] font-bold">
                          Envío Gratis
                        </Badge>
                      )}
                    </div>
                  </Link>

                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                    <span>{product.petType}</span>
                    <span>{product.category}</span>
                  </div>

                  <h3 className="text-base font-bold text-zinc-900 leading-snug mb-1.5">
                    <Link
                      to={`/producto/${product.productId}`}
                      className="text-zinc-900 hover:text-primary no-underline"
                    >
                      {product.name}
                    </Link>
                  </h3>

                  <p className="text-xs text-zinc-500 line-clamp-2 mb-4">
                    {product.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-2">
                  <span className="text-base font-extrabold text-zinc-950">
                    ${Number(product.price || 0).toFixed(2)}{' '}
                    <span className="text-xs font-normal text-zinc-500">MXN</span>
                  </span>

                  {product.isBundle ? (
                    <Button asChild size="xs" className="rounded-lg">
                      <Link to={`/producto/${product.productId}`} className="no-underline">
                        Configurar
                      </Link>
                    </Button>
                  ) : product.stock > 0 ? (
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      className="rounded-lg border-zinc-300 hover:border-primary hover:text-primary"
                      onClick={() => addToCart(product, 1)}
                    >
                      Agregar
                    </Button>
                  ) : (
                    <Badge variant="outline" className="text-zinc-400">
                      Agotado
                    </Badge>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* =====================================================================
          SECCIÓN 3 — COMPARATIVA DE CONEJINAS + PAQUETES CON ENVÍO GRATIS
          ===================================================================== */}
      <section
        id="comparativa-conejinas"
        className="border-y border-zinc-200/80 bg-white py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Encabezado Comparativa */}
          <div className="max-w-3xl mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-primary block mb-2">
              Nutrición a la medida de su etapa
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-zinc-950 tracking-tight mb-3">
              Comparativa de Fórmulas Conejina MR. RABBIT
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 m-0">
              Conoce las diferencias entre nuestras tres presentaciones para elegir el alimento base
              ideal según la edad, actividad y sensibilidad digestiva de tu conejo.
            </p>
          </div>

          {/* Tarjetas Comparativas de las 3 Fórmulas */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-14">
            {CONEJINA_FORMULAS.map((formula) => (
              <article
                key={formula.id}
                className={`flex flex-col justify-between rounded-2xl border-2 ${formula.accentBorder} ${formula.accentBg} p-6 transition-all`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${formula.badgeClass}`}>
                      <span className="size-2 rounded-full bg-white" />
                      {formula.badgeText}
                    </span>
                    <span className="text-xs font-semibold text-zinc-500">
                      Fórmula MR. RABBIT
                    </span>
                  </div>

                  <h3 className="text-2xl font-extrabold text-zinc-950 mb-1">
                    {formula.name}
                  </h3>
                  <p className="text-xs font-bold uppercase tracking-wider text-zinc-600 mb-4">
                    {formula.subtitle}
                  </p>

                  <div className="rounded-xl bg-white/90 border border-zinc-200/80 p-3.5 mb-4 grid gap-2 text-xs">
                    <div>
                      <span className="font-bold text-zinc-900 block">Ideal para:</span>
                      <span className="text-zinc-600">{formula.idealFor}</span>
                    </div>
                    <div className="pt-2 border-t border-zinc-100">
                      <span className="font-bold text-zinc-900 block">Perfil nutricional:</span>
                      <span className="text-zinc-600">{formula.proteinProfile}</span>
                    </div>
                    <div className="pt-2 border-t border-zinc-100">
                      <span className="font-bold text-zinc-900 block">Tipo de pellet:</span>
                      <span className="text-zinc-600">{formula.pelletType}</span>
                    </div>
                  </div>

                  <ul className="space-y-2 text-xs text-zinc-700 list-none p-0 m-0 mb-6">
                    {formula.highlights.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <CheckCircle2Icon className="size-4 text-zinc-900 shrink-0 mt-0.5" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Button
                  asChild
                  variant="outline"
                  className="w-full rounded-xl bg-white font-bold border-zinc-300 hover:border-zinc-900"
                >
                  <Link to="/catalogo?categoria=alimento-conejos" className="no-underline">
                    Ver {formula.name} en Catálogo
                  </Link>
                </Button>
              </article>
            ))}
          </div>

          {/* Sub-bloque: Paquetes con Envío Gratis */}
          <div className="rounded-3xl border border-zinc-200 bg-zinc-950 text-white p-6 sm:p-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-3 py-1 text-xs font-bold text-emerald-300 mb-3">
                  <TruckIcon className="size-3.5" />
                  Envío Gratis Incluido
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight m-0">
                  Paquetes Configurables con Envío Gratis
                </h3>
                <p className="text-sm text-zinc-300 mt-2 max-w-2xl m-0">
                  Elige tu paquete según la fórmula de Conejina que prefieras y personaliza tus
                  complementos de heno y snacks antes de agregarlo al carrito.
                </p>
              </div>

              <Button
                asChild
                variant="secondary"
                className="rounded-xl font-bold w-fit shrink-0"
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
                    className="flex flex-col justify-between rounded-2xl border border-white/15 bg-white/5 p-5 backdrop-blur-sm"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <Badge className="bg-emerald-500 text-zinc-950 font-bold">
                          <TruckIcon className="size-3 mr-1" />
                          Envío Gratis
                        </Badge>
                        {bundle.isBundle && (
                          <span className="text-xs font-semibold text-purple-300">
                            Configurable
                          </span>
                        )}
                      </div>

                      <h4 className="text-xl font-extrabold text-white mb-1.5">
                        {bundle.name}
                      </h4>
                      <p className="text-xs text-zinc-300 leading-relaxed mb-4 line-clamp-3">
                        {bundle.description}
                      </p>

                      {Array.isArray(bundle.bundleOptions) && bundle.bundleOptions.length > 0 && (
                        <div className="rounded-xl bg-white/5 border border-white/10 p-3 mb-4">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-purple-300 block mb-1.5">
                            Opciones que podrás elegir:
                          </span>
                          <ul className="space-y-1 text-xs text-zinc-200 list-none p-0 m-0">
                            {bundle.bundleOptions.map((opt) => (
                              <li key={opt.label} className="flex items-center gap-1.5">
                                <PackageIcon className="size-3.5 text-emerald-400 shrink-0" />
                                <span>
                                  <strong>{opt.label}:</strong>{' '}
                                  {Array.isArray(opt.choices) ? opt.choices.join(' / ') : ''}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-xs text-zinc-400 block">Precio paquete</span>
                        <span className="text-2xl font-extrabold text-white">
                          ${Number(bundle.price || 0).toFixed(2)}{' '}
                          <span className="text-xs font-normal text-zinc-400">MXN</span>
                        </span>
                      </div>

                      <Button asChild className="rounded-xl font-bold">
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
                    className="flex flex-col justify-between rounded-2xl border border-white/15 bg-white/5 p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <Badge className="bg-emerald-500 text-zinc-950 font-bold">
                          <TruckIcon className="size-3 mr-1" />
                          Envío Gratis
                        </Badge>
                        <span className="text-xs font-semibold text-purple-300">
                          {pkg.formula}
                        </span>
                      </div>

                      <h4 className="text-xl font-extrabold text-white mb-1.5">{pkg.name}</h4>
                      <p className="text-xs text-zinc-300 leading-relaxed mb-4">
                        {pkg.description}
                      </p>

                      <div className="rounded-xl bg-white/5 border border-white/10 p-3 mb-4">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-purple-300 block mb-1.5">
                          Configurable a tu gusto:
                        </span>
                        <ul className="space-y-1 text-xs text-zinc-200 list-none p-0 m-0">
                          {pkg.optionsPreview.map((opt) => (
                            <li key={opt} className="flex items-center gap-1.5">
                              <PackageIcon className="size-3.5 text-emerald-400 shrink-0" />
                              <span>{opt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-xs text-zinc-400 block">Envío incluido</span>
                        <span className="text-2xl font-extrabold text-white">
                          ${pkg.price.toFixed(2)}{' '}
                          <span className="text-xs font-normal text-zinc-400">MXN</span>
                        </span>
                      </div>

                      <Button asChild className="rounded-xl font-bold">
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
          SECCIÓN 4 — PROMOCIONES
          ===================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-amber-300/80 bg-amber-50/60 p-6 sm:p-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-900 mb-2">
                <TagIcon className="size-3.5" />
                Promociones Especiales
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 tracking-tight m-0">
                Ofertas y Combos de Temporada
              </h2>
              <p className="text-sm text-zinc-600 mt-1 m-0">
                Aprovecha precios especiales en alimento, henos selectos y premios naturales.
              </p>
            </div>

            <Button asChild variant="outline" className="rounded-xl border-amber-400 bg-white font-bold w-fit">
              <Link to="/catalogo?promociones=1" className="no-underline">
                Ver promociones en catálogo
                <ArrowRightIcon className="size-4 ml-1" />
              </Link>
            </Button>
          </div>

          {promoProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {promoProducts.slice(0, 3).map((product) => (
                <article
                  key={product.productId}
                  className="flex flex-col justify-between rounded-2xl border border-amber-200 bg-white p-4 shadow-xs"
                >
                  <div className="flex gap-4">
                    <Link
                      to={`/producto/${product.productId}`}
                      className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-zinc-100 no-underline"
                    >
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </Link>
                    <div className="flex flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap gap-1 mb-1">
                          <Badge className="bg-amber-500 text-zinc-950 text-[10px] font-bold">
                            Promoción
                          </Badge>
                          {product.freeShipping && (
                            <Badge className="bg-emerald-600 text-white text-[10px] font-bold">
                              Envío Gratis
                            </Badge>
                          )}
                        </div>
                        <h3 className="text-sm font-bold text-zinc-900 leading-snug m-0">
                          <Link
                            to={`/producto/${product.productId}`}
                            className="text-zinc-900 hover:text-primary no-underline"
                          >
                            {product.name}
                          </Link>
                        </h3>
                      </div>
                      <span className="text-base font-extrabold text-zinc-950">
                        ${Number(product.price || 0).toFixed(2)} MXN
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-zinc-100 flex justify-end">
                    <Button asChild size="xs" className="rounded-lg">
                      <Link to={`/producto/${product.productId}`} className="no-underline">
                        Ver detalle
                      </Link>
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-amber-200/80 bg-white p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-zinc-900 mb-1">
                  ¿Buscas el mejor valor por tu compra?
                </h3>
                <p className="text-xs sm:text-sm text-zinc-600 m-0">
                  Nuestros Paquetes Clásico ($450), Especial ($500) y Premium ($550) incluyen{' '}
                  <strong>Envío Gratis</strong> y complementos personalizables.
                </p>
              </div>
              <Button asChild className="rounded-xl shrink-0">
                <Link to="/catalogo?categoria=paquetes" className="no-underline">
                  Explorar Paquetes con Envío Gratis
                </Link>
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* =====================================================================
          SECCIÓN 5 — EXPLORAR POR CATEGORÍA
          ===================================================================== */}
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-widest text-primary block mb-1.5">
            Compra por departamento
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 tracking-tight m-0">
            Explorar por Categoría
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {EXPLORE_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              to={`/catalogo?categoria=${cat.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-4 no-underline transition-all hover:-translate-y-1 hover:border-purple-300 hover:shadow-md"
            >
              <div>
                <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-zinc-100 mb-3.5">
                  <img
                    src={cat.image}
                    alt={cat.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <h3 className="text-base font-extrabold text-zinc-950 group-hover:text-primary mb-1">
                  {cat.title}
                </h3>
                <p className="text-xs text-zinc-500 leading-relaxed mb-3">
                  {cat.description}
                </p>
              </div>

              <span className="inline-flex items-center gap-1 text-xs font-bold text-primary">
                Filtrar en catálogo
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
