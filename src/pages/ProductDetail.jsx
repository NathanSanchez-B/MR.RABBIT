import { resolveProductImage } from "../utils/resolveImage";
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import {
  ArrowLeftIcon,
  MinusIcon,
  PlusIcon,
  ShoppingBagIcon,
  TruckIcon,
  SparklesIcon,
  TagIcon,
  PackageIcon
} from 'lucide-react';
import { toast } from 'sonner';
import { MOCK_PRODUCTS, formatCategoryLabel } from '../data/mockProducts';
import { useCart } from '../hooks/useCart';
import { usePageMeta } from '../hooks/usePageMeta';
import { db } from '../services/firebase';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState({});

  usePageMeta({
    title: product?.name ? product.name : 'Detalle de Producto',
    description:
      product?.description ||
      'Alimento botánico natural, henos selectos y premios saludables para conejos y cuyos en MR. RABBIT México.',
    path: id ? `/producto/${id}` : '/catalogo'
  });

  useEffect(() => {
    // Los productos de ejemplo solo existen en desarrollo; en producción nunca se muestran.
    const findDevFallback = () =>
      import.meta.env.DEV ? MOCK_PRODUCTS.find((p) => p.productId === id) || null : null;

    const fetchProduct = async () => {
      setLoading(true);
      setSelectedOptions({});
      setQuantity(1);
      try {
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          // Productos pausados explícitamente (isActive === false) se tratan como inexistentes.
          setProduct(
            data.isActive !== false
              ? { productId: docSnap.id, ...data, isActive: data.isActive ?? true }
              : null
          );
        } else {
          setProduct(findDevFallback());
        }
      } catch (err) {
        console.error('Error al obtener detalles de producto desde Firestore:', err);
        setProduct(findDevFallback());
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-4xl px-4 py-20 pb-24 text-center text-sm font-medium text-zinc-500">
        Cargando detalles del producto...
      </main>
    );
  }

  if (!product) {
    return (
      <main className="mx-auto w-full max-w-lg px-4 py-20 pb-24 text-center space-y-4">
        <h2 className="text-2xl font-extrabold text-[#1e082b] m-0">Producto No Encontrado</h2>
        <p className="text-sm text-zinc-600 m-0">
          Lo sentimos, el producto solicitado no existe o ha sido retirado del catálogo.
        </p>
        <Button asChild className="rounded-full bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold">
          <Link to="/catalogo" className="no-underline">
            Volver al Catálogo
          </Link>
        </Button>
      </main>
    );
  }

  const isBundle = Boolean(product.isBundle);
  const bundleOptions =
    isBundle && Array.isArray(product.bundleOptions)
      ? product.bundleOptions.filter(
          (group) =>
            group &&
            typeof group.label === 'string' &&
            group.label.trim().length > 0 &&
            Array.isArray(group.choices) &&
            group.choices.length > 0
        )
      : [];

  const allOptionsSelected =
    bundleOptions.length === 0 ||
    bundleOptions.every((group) => {
      const label = group.label.trim();
      const val = selectedOptions[label];
      return typeof val === 'string' && val.trim().length > 0;
    });

  const handleOptionChange = (label, value) => {
    setSelectedOptions((prev) => ({
      ...prev,
      [label]: value
    }));
  };

  const handleIncrement = () => {
    if (product.stock && quantity >= product.stock) {
      toast.warning(`Stock máximo disponible alcanzado (${product.stock} unidades).`);
      return;
    }
    setQuantity((q) => q + 1);
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity((q) => q - 1);
    }
  };

  const handleAdd = () => {
    if (!allOptionsSelected) {
      toast.warning('Por favor selecciona todas las opciones del paquete antes de continuar.');
      return;
    }
    const payloadOptions = bundleOptions.length > 0 ? selectedOptions : null;
    const added = addToCart({ ...product, selectedOptions: payloadOptions }, quantity, payloadOptions);
    if (added) {
      toast.success(`"${product.name}" se agregó al carrito.`);
    }
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pt-6 pb-24 sm:px-6 sm:pt-10 lg:px-8">
      <div className="mb-5">
        <Link
          to="/catalogo"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-zinc-600 hover:text-[#8e22bb] no-underline"
        >
          <ArrowLeftIcon className="size-4 shrink-0" />
          Volver al catálogo
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 rounded-[24px] sm:rounded-[28px] border border-zinc-200 bg-white p-4 sm:p-8 lg:p-10">
        {/* Imagen del producto */}
        <div className="lg:col-span-6 min-w-0">
          <div className="relative aspect-square w-full overflow-hidden rounded-[20px] border border-zinc-200/80 bg-white p-4">
            <img
              src={resolveProductImage(product)}
              alt={product.name}
              className="h-full w-full object-contain"
            />
            <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 max-w-[calc(100%-1.5rem)]">
              <Badge variant="secondary" className="rounded-full capitalize font-bold text-[11px]">
                {product.petType}
              </Badge>
              {product.isNew && (
                <Badge className="rounded-full bg-[#8e22bb] text-white font-bold text-[11px] gap-1">
                  <SparklesIcon className="size-3" />
                  Novedad
                </Badge>
              )}
              {product.isPromo && (
                <Badge className="rounded-full bg-amber-500 text-zinc-950 font-bold text-[11px] gap-1">
                  <TagIcon className="size-3" />
                  Promoción
                </Badge>
              )}
              {product.freeShipping && (
                <Badge className="rounded-full bg-[#10b981] text-white font-bold text-[11px] gap-1">
                  <TruckIcon className="size-3" />
                  Envío Gratis
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Información y Configurador */}
        <div className="lg:col-span-6 flex flex-col justify-between min-w-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-xs font-black uppercase tracking-widest text-[#8e22bb]">
                {formatCategoryLabel(product.category)}
              </span>
              {product.freeShipping && (
                <Badge
                  variant="secondary"
                  className="rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold gap-1 text-[11px]"
                >
                  <TruckIcon className="size-3" />
                  Envío Gratis incluido
                </Badge>
              )}
            </div>

            <h1 className="text-xl sm:text-3xl font-black text-[#1e082b] tracking-tight leading-tight mb-3 break-words">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-2xl sm:text-3xl font-black text-[#1e082b]">
                ${Number(product.price || 0).toFixed(2)}
              </span>
              <span className="text-sm font-semibold text-zinc-500">MXN</span>
            </div>

            <div className="mb-5">
              {product.stock > 0 ? (
                <Badge
                  variant="outline"
                  className="rounded-full border-emerald-300 bg-emerald-50 text-emerald-800 font-semibold"
                >
                  Disponible: {product.stock} unidades
                </Badge>
              ) : (
                <Badge variant="destructive" className="rounded-full">
                  Agotado temporalmente
                </Badge>
              )}
            </div>

            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed mb-6 break-words">
              {product.description}
            </p>

            {/* Configurador de Paquetes (100% contenido dentro de 390px) */}
            {bundleOptions.length > 0 && (
              <div className="rounded-[20px] border border-purple-200 bg-[#faf7fc] p-4 sm:p-5 mb-6 space-y-4 w-full max-w-full">
                <div className="flex items-center gap-2">
                  <PackageIcon className="size-4 text-[#8e22bb] shrink-0" />
                  <h2 className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#1e082b] m-0">
                    Personaliza tu paquete
                  </h2>
                </div>

                <div className="grid gap-3.5 w-full">
                  {bundleOptions.map((group) => {
                    const label = group.label.trim();
                    const choices = group.choices
                      .map((c) => String(c).trim())
                      .filter(Boolean);
                    return (
                      <div key={label} className="grid gap-1.5 min-w-0">
                        <Label className="text-xs font-bold text-zinc-800 break-words">
                          {label} *
                        </Label>
                        <Select
                          value={selectedOptions[label] || ''}
                          onValueChange={(val) => handleOptionChange(label, val)}
                        >
                          <SelectTrigger className="w-full max-w-full min-h-[44px] bg-white rounded-xl text-left">
                            <SelectValue placeholder="Elige una opción" />
                          </SelectTrigger>
                          <SelectContent className="max-w-[calc(100vw-2rem)]">
                            {choices.map((choice) => (
                              <SelectItem key={choice} value={choice}>
                                {choice}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    );
                  })}
                </div>

                {!allOptionsSelected && (
                  <p className="text-xs font-medium text-amber-800 m-0">
                    Selecciona cada opción del paquete para habilitar el botón de compra.
                  </p>
                )}
              </div>
            )}
          </div>

          {product.stock > 0 && (
            <div className="pt-5 border-t border-zinc-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full">
              <div className="inline-flex min-h-[46px] items-center justify-between rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={handleDecrement}
                  disabled={quantity <= 1}
                  aria-label="Disminuir cantidad"
                  className="rounded-full"
                >
                  <MinusIcon className="size-4" />
                </Button>
                <span className="min-w-[3ch] text-center text-sm font-extrabold text-[#1e082b]">
                  {quantity}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={handleIncrement}
                  aria-label="Aumentar cantidad"
                  className="rounded-full"
                >
                  <PlusIcon className="size-4" />
                </Button>
              </div>

              <Button
                type="button"
                size="lg"
                disabled={!allOptionsSelected}
                onClick={handleAdd}
                className="flex-1 min-h-[46px] rounded-full bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold gap-2 text-xs sm:text-sm px-5"
              >
                <ShoppingBagIcon className="size-4 shrink-0" />
                <span className="truncate">
                  {allOptionsSelected ? 'Agregar al carrito' : 'Elige opciones del paquete'}
                </span>
              </Button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default ProductDetail;
