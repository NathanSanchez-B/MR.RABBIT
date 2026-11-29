import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { collection, getDocs, query, where } from 'firebase/firestore';
import {
  SearchIcon,
  SparklesIcon,
  TagIcon,
  TruckIcon,
  PackageIcon,
  ShoppingBagIcon
} from 'lucide-react';
import { toast } from 'sonner';
import { useCart } from '../hooks/useCart';
import { db } from '../services/firebase';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import c2Img from '../assets/c2.jpg';
import c3Img from '../assets/c3.jpg';
import c4Img from '../assets/c4.jpg';
import c6Img from '../assets/c6.jpg';
import c10Img from '../assets/c10.jpg';
import c00Img from '../assets/c00.jpg';
import cruellaImg from '../assets/cruella.jpg';
import './Catalog.css';

// Mock de productos de respaldo únicamente para desarrollo local (import.meta.env.DEV)
// Exclusivamente productos reales de MR. RABBIT para conejos y cuyos (sin fotos externas de otras mascotas).
const MOCK_PRODUCTS = [
  {
    productId: 'prod_1',
    name: 'Conejina Clásica Etiqueta Verde 1.5 kg',
    description:
      'Fórmula con mayor aporte de proteína y nutrientes esenciales, ideal para gazapos en crecimiento, hembras gestantes y etapa de lactancia.',
    price: 185.0,
    stock: 22,
    petType: 'conejos',
    category: 'alimentacion',
    imageUrl: c2Img,
    isNew: false,
    isPromo: false,
    freeShipping: false,
    isBundle: false,
    isActive: true
  },
  {
    productId: 'prod_2',
    name: 'Conejina Especial Pellet Delgado 1.5 kg',
    description:
      'Pellet delgado con proteína moderada formulado para mantenimiento diario, desgaste dental uniforme y peso estable en conejos adultos.',
    price: 210.0,
    stock: 20,
    petType: 'conejos',
    category: 'alimentacion',
    imageUrl: c6Img,
    isNew: true,
    isPromo: false,
    freeShipping: false,
    isBundle: false,
    isActive: true
  },
  {
    productId: 'prod_3',
    name: 'Conejina Premium con Botánicos 1.5 kg',
    description:
      'Fórmula funcional enriquecida con caléndula, rosa de castilla, manzanilla y antioxidantes naturales para bienestar digestivo e inmunológico.',
    price: 250.0,
    stock: 15,
    petType: 'conejos',
    category: 'alimentacion',
    imageUrl: cruellaImg,
    isNew: true,
    isPromo: false,
    freeShipping: false,
    isBundle: false,
    isActive: true
  },
  {
    productId: 'prod_4',
    name: 'Heno de Avena Selecto MR. RABBIT 1 kg',
    description:
      'Heno de avena verde de corte fresco, alto en fibra larga indispensable para el desgaste dental y la salud gastrointestinal de conejos y cuyos.',
    price: 165.0,
    stock: 25,
    petType: 'conejos',
    category: 'heno',
    imageUrl: c10Img,
    isNew: true,
    isPromo: false,
    freeShipping: false,
    isBundle: false,
    isActive: true
  },
  {
    productId: 'prod_5',
    name: 'Tubo para Roer con Mix de Hierbas y Caléndula',
    description:
      'Snack y juguete comestible recubierto con mezcla floral natural para el desgaste dental y enriquecimiento ambiental de conejos y cuyos.',
    price: 115.0,
    stock: 14,
    petType: 'conejos',
    category: 'snacks',
    imageUrl: c3Img,
    isNew: false,
    isPromo: true,
    freeShipping: false,
    isBundle: false,
    isActive: true
  },
  {
    productId: 'prod_6',
    name: 'Alimento Balanceado con Vitamina C para Cuyos 1.5 kg',
    description:
      'Alimento completo enriquecido con Vitamina C estabilizada y fibra vegetal seleccionada específicamente para cuyos (cobayas).',
    price: 245.0,
    stock: 18,
    petType: 'cuyos',
    category: 'alimentacion',
    imageUrl: c4Img,
    isNew: true,
    isPromo: false,
    freeShipping: false,
    isBundle: false,
    isActive: true
  },
  {
    productId: 'prod_7',
    name: 'Paquete Especial MR. RABBIT (Envío Gratis)',
    description:
      'Incluye Conejina Especial de pellet delgado + complemento de 1 kg a elegir + snack botánico a elegir con envío gratis incluido.',
    price: 500.0,
    stock: 12,
    petType: 'conejos',
    category: 'paquetes',
    imageUrl: c10Img,
    isNew: true,
    isPromo: true,
    freeShipping: true,
    isBundle: true,
    bundleOptions: [
      {
        label: 'Complemento 1 kg',
        choices: ['Heno de avena 1 kg', 'Conejina Clásica 1 kg', 'Heno de alfalfa 1 kg']
      },
      {
        label: 'Snack Natural',
        choices: [
          'Tubo para roer con hierbas',
          'Mix de caléndula y rosa de castilla',
          'Manzana deshidratada natural'
        ]
      }
    ],
    isActive: true
  },
  {
    productId: 'prod_8',
    name: 'Arnés Ergonómico de Paseo para Conejo',
    description:
      'Arnés suave de tela transpirable con ajuste cómodo y correa incluida para paseos seguros en jardín.',
    price: 220.0,
    stock: 8,
    petType: 'conejos',
    category: 'accesorios',
    imageUrl: c00Img,
    isNew: false,
    isPromo: true,
    freeShipping: false,
    isBundle: false,
    isActive: true
  }
];

const CATEGORY_TABS = [
  { id: 'todos', label: 'Todos' },
  { id: 'alimento-conejos', label: 'Alimento para conejos' },
  { id: 'alimento-roedores', label: 'Alimento para roedores' },
  { id: 'snacks', label: 'Snacks y frutas' },
  { id: 'paquetes', label: 'Paquetes' },
  { id: 'accesorios', label: 'Accesorios' }
];

const getCategoryLabel = (cat) => {
  const mapping = {
    alimentacion: 'Alimentación',
    'alimento completo': 'Alimentación',
    'alimento-conejos': 'Alimento para conejos',
    'alimento-roedores': 'Alimento para roedores',
    heno: 'Henos Selectos',
    henos: 'Henos Selectos',
    snacks: 'Snacks y frutas',
    snacks_accesorios: 'Snacks y frutas',
    higiene: 'Higiene y Salud',
    accesorios: 'Accesorios',
    paquetes: 'Paquetes',
    packs_especiales: 'Paquetes'
  };
  return mapping[cat] || cat;
};

function matchesCatalogCategory(product, selectedCat) {
  if (!selectedCat || selectedCat === 'todos') return true;
  const cat = (product.category || '').toLowerCase();
  const pet = (product.petType || '').toLowerCase();
  const isFoodOrHay =
    cat === 'alimentacion' ||
    cat === 'alimento completo' ||
    cat === 'heno' ||
    cat === 'henos';

  switch (selectedCat) {
    case 'alimento-conejos':
      return (isFoodOrHay && pet === 'conejos') || cat === 'alimento-conejos';
    case 'alimento-roedores':
      return (isFoodOrHay && (pet === 'cobayas' || pet === 'cuyos' || pet === 'hamsteres')) || cat === 'alimento-roedores';
    case 'alimentacion':
      return isFoodOrHay;
    case 'heno':
      return cat === 'heno' || cat === 'henos';
    case 'snacks':
      return cat === 'snacks' || cat === 'snacks_accesorios';
    case 'paquetes':
      return (
        product.isBundle === true ||
        cat === 'paquetes' ||
        cat === 'packs_especiales'
      );
    case 'higiene':
      return cat === 'higiene';
    case 'accesorios':
      return cat === 'accesorios' || cat === 'higiene' || cat === 'snacks_accesorios';
    default:
      return cat === selectedCat;
  }
}

function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart } = useCart();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const initialCat = searchParams.get('categoria') || searchParams.get('category') || 'todos';
  const initialPet = searchParams.get('petType') || 'todos';
  const onlyPromos = searchParams.get('promociones') === '1';

  const [selectedPet, setSelectedPet] = useState(initialPet);
  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const productsColRef = collection(db, 'products');
        const q = query(productsColRef, where('isActive', '==', true));
        const querySnapshot = await getDocs(q);

        const productsList = [];
        querySnapshot.forEach((docSnapshot) => {
          productsList.push({
            productId: docSnapshot.id,
            ...docSnapshot.data()
          });
        });

        // Los productos de ejemplo solo se usan en desarrollo; en producción nunca aparecen.
        if (productsList.length === 0 && import.meta.env.DEV) {
          setProducts(MOCK_PRODUCTS);
        } else {
          setProducts(productsList);
        }
      } catch (err) {
        console.error('Error al leer productos de Firestore:', err);
        setProducts(import.meta.env.DEV ? MOCK_PRODUCTS : []);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Sincroniza filtros con la URL (?categoria=, ?category=, ?petType=) durante el render
  const [prevSearchParams, setPrevSearchParams] = useState(searchParams);
  if (prevSearchParams !== searchParams) {
    setPrevSearchParams(searchParams);
    const petParam = searchParams.get('petType') || 'todos';
    const catParam = searchParams.get('categoria') || searchParams.get('category') || 'todos';
    setSelectedPet(petParam);
    setSelectedCategory(catParam);
  }

  const handlePetFilterChange = (pet) => {
    setSelectedPet(pet);
    const newParams = {};
    if (pet !== 'todos') newParams.petType = pet;
    if (selectedCategory !== 'todos') newParams.categoria = selectedCategory;
    setSearchParams(newParams);
  };

  const handleCategoryFilterChange = (cat) => {
    setSelectedCategory(cat);
    const newParams = {};
    if (selectedPet !== 'todos') newParams.petType = selectedPet;
    if (cat !== 'todos') newParams.categoria = cat;
    setSearchParams(newParams);
  };

  const filteredProducts = products.filter((product) => {
    if (!product.isActive) return false;
    if (onlyPromos && !product.isPromo) return false;

    const productPet = (product.petType || '').toLowerCase();
    const matchesPet =
      selectedPet === 'todos' ||
      productPet === selectedPet ||
      (selectedPet === 'cuyos' && (productPet === 'cuyos' || productPet === 'cobayas')) ||
      (selectedPet === 'cobayas' && (productPet === 'cuyos' || productPet === 'cobayas'));
    const matchesCategory = matchesCatalogCategory(product, selectedCategory);
    const q = searchQuery.trim().toLowerCase();
    const matchesSearchText =
      !q ||
      (product.name || '').toLowerCase().includes(q) ||
      (product.description || '').toLowerCase().includes(q);

    return matchesPet && matchesCategory && matchesSearchText;
  });

  const handleQuickAdd = (product) => {
    addToCart(product, 1);
    toast.success(`"${product.name}" agregado al carrito.`);
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Encabezado */}
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-widest text-primary block mb-1.5">
          Tienda MR. RABBIT
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-zinc-950 tracking-tight m-0">
          Catálogo de Productos
        </h1>
      </div>

      {/* Pestañas superiores sincronizadas con ?categoria= */}
      <div className="flex flex-wrap items-center gap-2 pb-6 mb-8 border-b border-zinc-200">
        {CATEGORY_TABS.map((tab) => {
          const isActive = selectedCategory === tab.id;
          return (
            <Button
              key={tab.id}
              type="button"
              variant={isActive ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleCategoryFilterChange(tab.id)}
              className="rounded-xl font-semibold"
            >
              {tab.label}
            </Button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Barra lateral de filtros */}
        <aside className="lg:col-span-3 space-y-6">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-5">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2.5">
                Buscar producto
              </h3>
              <div className="relative">
                <SearchIcon className="size-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  type="search"
                  placeholder="Conejina, heno, snack..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2.5">
                Especie
              </h3>
              <div className="grid gap-1.5">
                {[
                  { id: 'todos', label: 'Todas las especies' },
                  { id: 'conejos', label: 'Conejos' },
                  { id: 'cuyos', label: 'Cuyos (Cobayas)' }
                ].map((pet) => (
                  <button
                    key={pet.id}
                    type="button"
                    onClick={() => handlePetFilterChange(pet.id)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
                      selectedPet === pet.id
                        ? 'bg-purple-50 text-primary'
                        : 'text-zinc-700 hover:bg-zinc-100'
                    }`}
                  >
                    {pet.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Rejilla de Productos */}
        <section className="lg:col-span-9">
          {loading ? (
            <div className="rounded-2xl border border-zinc-200 bg-white p-12 text-center text-zinc-500">
              Cargando productos...
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 m-0">
                  {filteredProducts.length} {filteredProducts.length === 1 ? 'producto' : 'productos'}
                </p>
                {(selectedCategory !== 'todos' || selectedPet !== 'todos' || searchQuery || onlyPromos) && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => {
                      setSelectedCategory('todos');
                      setSelectedPet('todos');
                      setSearchQuery('');
                      setSearchParams({});
                    }}
                  >
                    Limpiar filtros
                  </Button>
                )}
              </div>

              {filteredProducts.length === 0 ? (
                <div className="rounded-2xl border border-zinc-200 bg-white p-12 text-center">
                  <p className="text-base font-semibold text-zinc-800 mb-2">
                    No hay artículos que coincidan con la selección.
                  </p>
                  <p className="text-xs text-zinc-500 mb-4">
                    Prueba con otra categoría o limpia los filtros activos.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleCategoryFilterChange('todos')}
                  >
                    Ver todos los productos
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredProducts.map((product) => (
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
                          {/* Badges comerciales: Novedad, Promoción, Envío Gratis, Paquete */}
                          <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1">
                            {product.isNew && (
                              <Badge className="bg-primary text-white text-[10px] font-bold gap-1">
                                <SparklesIcon className="size-2.5" />
                                Novedad
                              </Badge>
                            )}
                            {product.isPromo && (
                              <Badge className="bg-amber-500 text-zinc-950 text-[10px] font-bold gap-1">
                                <TagIcon className="size-2.5" />
                                Promoción
                              </Badge>
                            )}
                            {product.freeShipping && (
                              <Badge className="bg-emerald-600 text-white text-[10px] font-bold gap-1">
                                <TruckIcon className="size-2.5" />
                                Envío Gratis
                              </Badge>
                            )}
                            {product.isBundle && (
                              <Badge
                                variant="secondary"
                                className="bg-zinc-900/90 text-white text-[10px] font-bold gap-1"
                              >
                                <PackageIcon className="size-2.5" />
                                Paquete
                              </Badge>
                            )}
                          </div>
                        </Link>

                        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                          <span>{getCategoryLabel(product.category)}</span>
                          <span className="capitalize">{product.petType}</span>
                        </div>

                        <h4 className="text-base font-bold text-zinc-900 leading-snug mb-1.5">
                          <Link
                            to={`/producto/${product.productId}`}
                            className="text-zinc-900 hover:text-primary no-underline"
                          >
                            {product.name}
                          </Link>
                        </h4>

                        <p className="text-xs text-zinc-500 line-clamp-2 mb-4">
                          {product.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-2">
                        <span className="text-base font-extrabold text-zinc-950">
                          ${Number(product.price || 0).toFixed(2)}{' '}
                          <span className="text-xs font-normal text-zinc-500">MXN</span>
                        </span>

                        {product.stock > 0 ? (
                          product.isBundle ? (
                            <Button asChild size="sm" className="rounded-xl gap-1.5">
                              <Link to={`/producto/${product.productId}`} className="no-underline">
                                <PackageIcon className="size-3.5" />
                                Configurar
                              </Link>
                            </Button>
                          ) : (
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => handleQuickAdd(product)}
                              className="rounded-xl gap-1.5"
                            >
                              <ShoppingBagIcon className="size-3.5" />
                              Añadir
                            </Button>
                          )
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
            </>
          )}
        </section>
      </div>
    </main>
  );
}

export default Catalog;
export { MOCK_PRODUCTS };
