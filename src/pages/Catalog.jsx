import { resolveImage } from '../utils/resolveImage';
import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { collection, getDocs } from 'firebase/firestore';
import {
  SearchIcon,
  SparklesIcon,
  TagIcon,
  TruckIcon,
  PackageIcon,
  ShoppingBagIcon,
  CheckCircle2Icon
} from 'lucide-react';
import { toast } from 'sonner';
import { useCart } from '../hooks/useCart';
import { usePageMeta } from '../hooks/usePageMeta';
import { db } from '../services/firebase';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { MOCK_PRODUCTS, formatCategoryLabel } from '../data/mockProducts';

const CATEGORY_TABS = [
  { id: 'todos', label: 'Todos' },
  { id: 'alimento-conejos', label: 'Alimento conejos' },
  { id: 'alimento-roedores', label: 'Roedores' },
  { id: 'snacks', label: 'Snacks y frutas' },
  { id: 'paquetes', label: 'Paquetes' },
  { id: 'accesorios', label: 'Accesorios' }
];

const PET_FILTERS = [
  { id: 'todos', label: 'Todas las especies' },
  { id: 'conejos', label: 'Conejos' },
  { id: 'cuyos', label: 'Cuyos (Cobayas)' }
];

function matchesCatalogCategory(product, selectedCat) {
  if (!selectedCat || selectedCat === 'todos') return true;
  const cat = (product.category || '').toLowerCase();
  const pet = (product.petType || '').toLowerCase();
  const isFoodOrHay =
    cat === 'alimentacion' ||
    cat === 'alimentación' ||
    cat === 'alimento completo' ||
    cat === 'heno' ||
    cat === 'henos';

  switch (selectedCat) {
    case 'alimento-conejos':
      return (isFoodOrHay && pet === 'conejos') || cat === 'alimento-conejos';
    case 'alimento-roedores':
      return (
        (isFoodOrHay && (pet === 'cobayas' || pet === 'cuyos' || pet === 'hamsteres')) ||
        cat === 'alimento-roedores'
      );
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
  const { addToCart, recentlyAddedMap } = useCart();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const initialCat = searchParams.get('categoria') || searchParams.get('category') || 'todos';
  const initialPet = searchParams.get('petType') || 'todos';
  const onlyPromos = searchParams.get('promociones') === '1';

  const [selectedPet, setSelectedPet] = useState(initialPet);
  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [searchQuery, setSearchQuery] = useState('');

  usePageMeta({
    title:
      selectedCategory !== 'todos'
        ? `Catálogo · ${formatCategoryLabel(selectedCategory)}`
        : 'Catálogo de Productos',
    description:
      'Compra Conejina Clásica, Especial y Premium, henos frescos de avena, snacks botánicos y paquetes configurables con envío gratis para conejos y cuyos en México.',
    path: '/catalogo'
  });

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const productsColRef = collection(db, 'products');
        const querySnapshot = await getDocs(productsColRef);

        const productsList = [];
        querySnapshot.forEach((docSnapshot) => {
          const data = docSnapshot.data();
          if (data.isActive !== false) {
            productsList.push({
              productId: docSnapshot.id,
              ...data,
              isActive: data.isActive ?? true
            });
          }
        });

        // Ordenar en cliente sin excluir documentos que no tengan createdAt
        productsList.sort((a, b) => {
          const dateA = a.createdAt || a.updatedAt || '';
          const dateB = b.createdAt || b.updatedAt || '';
          if (dateA && dateB) return String(dateB).localeCompare(String(dateA));
          if (dateB) return 1;
          if (dateA) return -1;
          return String(a.name || '').localeCompare(String(b.name || ''));
        });

        // Los productos de ejemplo solo se usan en desarrollo si Firestore aún está vacío.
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
    const added = addToCart(product, 1);
    if (added) {
      toast.success(`"${product.name}" agregado al carrito.`);
    }
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 pt-8 pb-24 sm:px-6 lg:px-8">
      {/* Encabezado */}
      <div className="mb-5 sm:mb-7">
        <span className="text-[11px] font-black uppercase tracking-[0.14em] text-[#8e22bb] block mb-1">
          Tienda MR. RABBIT
        </span>
        <h1 className="text-2xl sm:text-4xl font-black uppercase leading-[0.95] tracking-tight text-[#1e082b] m-0">
          Catálogo de Productos
        </h1>
      </div>

      {/* Controles móviles (< lg): buscador + fila horizontal deslizable de cápsulas */}
      <div className="lg:hidden space-y-3 mb-5">
        <div className="relative">
          <SearchIcon className="size-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="search"
            placeholder="Buscar Conejina, heno, snack..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-11 rounded-full bg-white border-zinc-200"
          />
        </div>

        {/* Cápsulas de categorías deslizables */}
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4"
          role="tablist"
          aria-label="Categorías de productos"
        >
          {CATEGORY_TABS.map((tab) => {
            const isActive = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleCategoryFilterChange(tab.id)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-bold transition-colors ${
                  isActive
                    ? 'bg-[#8e22bb] text-white'
                    : 'border border-zinc-200 bg-white text-zinc-700 hover:border-[#8e22bb]/50'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Cápsulas de especie deslizables */}
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4"
          aria-label="Filtrar por especie"
        >
          {PET_FILTERS.map((pet) => {
            const isActive = selectedPet === pet.id;
            return (
              <button
                key={pet.id}
                type="button"
                onClick={() => handlePetFilterChange(pet.id)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-purple-100 text-[#8e22bb] border border-[#8e22bb]/30'
                    : 'bg-zinc-100 text-zinc-600 border border-transparent'
                }`}
              >
                {pet.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Pestañas superiores Desktop (>= lg) */}
      <div className="hidden lg:flex flex-wrap items-center gap-2 pb-6 mb-8 border-b border-zinc-200">
        {CATEGORY_TABS.map((tab) => {
          const isActive = selectedCategory === tab.id;
          return (
            <Button
              key={tab.id}
              type="button"
              variant={isActive ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleCategoryFilterChange(tab.id)}
              className={`rounded-full font-bold px-4 ${
                isActive ? 'bg-[#8e22bb] hover:bg-[#771b9e] text-white' : 'bg-white'
              }`}
            >
              {tab.label}
            </Button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Barra lateral de filtros (solo Desktop >= lg) */}
        <aside className="hidden lg:block lg:col-span-3 space-y-6">
          <div className="rounded-[24px] border border-zinc-200 bg-white p-5 space-y-5">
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
                  className="pl-9 rounded-xl"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2.5">
                Especie
              </h3>
              <div className="grid gap-1.5">
                {PET_FILTERS.map((pet) => (
                  <button
                    key={pet.id}
                    type="button"
                    onClick={() => handlePetFilterChange(pet.id)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
                      selectedPet === pet.id
                        ? 'bg-purple-50 text-[#8e22bb]'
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
        <section className="lg:col-span-9 min-w-0">
          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-72 sm:h-88 rounded-[22px] sm:rounded-[28px] border border-zinc-200 bg-zinc-50 p-3 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2 mb-4">
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-500 m-0">
                  {filteredProducts.length}{' '}
                  {filteredProducts.length === 1 ? 'producto' : 'productos'}
                </p>
                {(selectedCategory !== 'todos' ||
                  selectedPet !== 'todos' ||
                  searchQuery ||
                  onlyPromos) && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    className="text-[#8e22bb] hover:bg-purple-50"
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
                <div className="rounded-[24px] border border-zinc-200 bg-white p-10 text-center">
                  <p className="text-base font-bold text-[#1e082b] mb-2">
                    No hay artículos que coincidan con la selección.
                  </p>
                  <p className="text-xs text-zinc-500 mb-4">
                    Prueba con otra categoría o limpia los filtros activos.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-full"
                    onClick={() => {
                      setSelectedCategory('todos');
                      setSelectedPet('todos');
                      setSearchQuery('');
                      setSearchParams({});
                    }}
                  >
                    Ver todos los productos
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
                  {filteredProducts.map((product) => {
                    const isJustAdded = Boolean(recentlyAddedMap?.[product.productId]);
                    return (
                      <article
                        key={product.productId}
                        className="group flex flex-col justify-between rounded-[22px] sm:rounded-[28px] border border-zinc-200/90 bg-white p-2.5 sm:p-4 transition-colors hover:border-[#8e22bb]/50"
                      >
                        <div>
                          <Link
                            to={`/producto/${product.productId}`}
                            className="relative block aspect-square w-full overflow-hidden rounded-[16px] sm:rounded-[20px] border border-zinc-100 bg-white p-3 mb-2.5 sm:mb-3.5 no-underline"
                          >
                            <img
                              src={resolveImage(product, product.name)}
                              alt={product.name}
                              loading="lazy"
                              className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                            {/* Badges comerciales */}
                            <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                              {product.isNew && (
                                <Badge className="rounded-full bg-[#8e22bb] text-white text-[9px] sm:text-[10px] font-bold px-2 py-0.5 gap-1">
                                  <SparklesIcon className="size-2.5 hidden sm:inline" />
                                  Nuevo
                                </Badge>
                              )}
                              {product.isPromo && (
                                <Badge className="rounded-full bg-amber-500 text-zinc-950 text-[9px] sm:text-[10px] font-bold px-2 py-0.5 gap-1">
                                  <TagIcon className="size-2.5 hidden sm:inline" />
                                  Promo
                                </Badge>
                              )}
                              {product.freeShipping && (
                                <Badge className="rounded-full bg-[#10b981] text-white text-[9px] sm:text-[10px] font-bold px-2 py-0.5 gap-1">
                                  <TruckIcon className="size-2.5 hidden sm:inline" />
                                  Envío Gratis
                                </Badge>
                              )}
                              {product.isBundle && (
                                <Badge
                                  variant="secondary"
                                  className="rounded-full bg-zinc-900 text-white text-[9px] sm:text-[10px] font-bold px-2 py-0.5 gap-1"
                                >
                                  <PackageIcon className="size-2.5 hidden sm:inline" />
                                  Paquete
                                </Badge>
                              )}
                            </div>
                          </Link>

                          <div className="flex items-center justify-between gap-1 text-[10px] font-black uppercase tracking-wider text-zinc-400 mb-1">
                            <span className="text-[#8e22bb] truncate">
                              {formatCategoryLabel(product.category)}
                            </span>
                            <span className="capitalize shrink-0 hidden sm:inline">
                              {product.petType}
                            </span>
                          </div>

                          <h4 className="text-xs sm:text-sm font-extrabold text-[#1e082b] leading-snug line-clamp-2 min-h-[2.5rem] mb-1.5">
                            <Link
                              to={`/producto/${product.productId}`}
                              className="text-[#1e082b] hover:text-[#8e22bb] no-underline"
                            >
                              {product.name}
                            </Link>
                          </h4>

                          <p className="hidden sm:line-clamp-2 text-xs text-zinc-500 mb-3">
                            {product.description}
                          </p>
                        </div>

                        <div className="pt-2.5 border-t border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="leading-none">
                            <span className="text-sm sm:text-base font-black text-[#1e082b]">
                              ${Number(product.price || 0).toFixed(2)}
                            </span>{' '}
                            <span className="text-[10px] font-semibold text-zinc-500">MXN</span>
                          </div>

                          {product.stock > 0 ? (
                            product.isBundle ? (
                              <Button
                                asChild
                                size="sm"
                                className="h-auto rounded-full bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold text-xs px-3 py-1.5 w-full sm:w-auto gap-1"
                              >
                                <Link
                                  to={`/producto/${product.productId}`}
                                  className="no-underline"
                                >
                                  <PackageIcon className="size-3.5 shrink-0" />
                                  Configurar
                                </Link>
                              </Button>
                            ) : (
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => handleQuickAdd(product)}
                                className={`h-auto rounded-full font-bold text-xs px-3 py-1.5 w-full sm:w-auto gap-1 ${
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
                            )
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
            </>
          )}
        </section>
      </div>
    </main>
  );
}

export default Catalog;
export { MOCK_PRODUCTS };
