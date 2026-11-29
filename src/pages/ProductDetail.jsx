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
import { MOCK_PRODUCTS } from './Catalog';
import { useCart } from '../hooks/useCart';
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
import './ProductDetail.css';

function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState({});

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
          setProduct(data.isActive !== false ? { productId: docSnap.id, ...data, isActive: data.isActive ?? true } : null);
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
      <main className="mx-auto max-w-4xl px-4 py-20 text-center text-sm font-medium text-zinc-500">
        Cargando detalles del producto...
      </main>
    );
  }

  if (!product) {
    return (
      <main className="mx-auto max-w-lg px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-extrabold text-zinc-950 m-0">Producto No Encontrado</h2>
        <p className="text-sm text-zinc-600 m-0">
          Lo sentimos, el producto solicitado no existe o ha sido retirado del catálogo.
        </p>
        <Button asChild className="rounded-xl font-bold">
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
    addToCart({ ...product, selectedOptions: payloadOptions }, quantity, payloadOptions);
    toast.success(`"${product.name}" se agregó al carrito.`);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          to="/catalogo"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-600 hover:text-primary no-underline"
        >
          <ArrowLeftIcon className="size-4" />
          Volver al catálogo
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 rounded-3xl border border-zinc-200 bg-white p-6 sm:p-10 shadow-xs">
        {/* Imagen del producto */}
        <div className="lg:col-span-6">
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-zinc-200/80 bg-white p-4">
            <img
              src={resolveProductImage(product)}
              alt={product.name}
              className="h-full w-full object-contain"
            />
            <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
              <Badge variant="secondary" className="capitalize font-bold">
                {product.petType}
              </Badge>
              {product.isNew && (
                <Badge className="bg-primary text-white font-bold gap-1">
                  <SparklesIcon className="size-3" />
                  Novedad
                </Badge>
              )}
              {product.isPromo && (
                <Badge className="bg-amber-500 text-zinc-950 font-bold gap-1">
                  <TagIcon className="size-3" />
                  Promoción
                </Badge>
              )}
              {product.freeShipping && (
                <Badge className="bg-emerald-600 text-white font-bold gap-1">
                  <TruckIcon className="size-3" />
                  Envío Gratis
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Información y Configurador */}
        <div className="lg:col-span-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-xs font-bold uppercase tracking-widest text-primary">
                {product.category}
              </span>
              {product.freeShipping && (
                <Badge
                  variant="secondary"
                  className="bg-emerald-500/15 text-emerald-800 border-emerald-300 font-bold gap-1"
                >
                  <TruckIcon className="size-3" />
                  Envío Gratis incluido
                </Badge>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 tracking-tight mb-3">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-3xl font-extrabold text-zinc-950">
                ${Number(product.price || 0).toFixed(2)}
              </span>
              <span className="text-sm font-semibold text-zinc-500">MXN</span>
            </div>

            <div className="mb-5">
              {product.stock > 0 ? (
                <Badge variant="outline" className="border-emerald-300 bg-emerald-50 text-emerald-800">
                  Disponible: {product.stock} unidades
                </Badge>
              ) : (
                <Badge variant="destructive">Agotado temporalmente</Badge>
              )}
            </div>

            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed mb-6">
              {product.description}
            </p>

            {/* Configurador de Paquetes (isBundle === true && bundleOptions) */}
            {bundleOptions.length > 0 && (
              <div className="rounded-2xl border border-purple-200 bg-purple-50/50 p-5 mb-6 space-y-4">
                <div className="flex items-center gap-2">
                  <PackageIcon className="size-4 text-primary" />
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-zinc-900 m-0">
                    Personaliza tu paquete
                  </h2>
                </div>

                <div className="grid gap-4">
                  {bundleOptions.map((group) => {
                    const label = group.label.trim();
                    const choices = group.choices
                      .map((c) => String(c).trim())
                      .filter(Boolean);
                    return (
                      <div key={label} className="grid gap-1.5">
                        <Label className="text-xs font-bold text-zinc-800">
                          {label} *
                        </Label>
                        <Select
                          value={selectedOptions[label] || ''}
                          onValueChange={(val) => handleOptionChange(label, val)}
                        >
                          <SelectTrigger className="w-full bg-white">
                            <SelectValue placeholder="Elige una opción" />
                          </SelectTrigger>
                          <SelectContent>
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
            <div className="pt-5 border-t border-zinc-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="inline-flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={handleDecrement}
                  disabled={quantity <= 1}
                  aria-label="Disminuir cantidad"
                >
                  <MinusIcon className="size-3.5" />
                </Button>
                <span className="min-w-[3ch] text-center text-sm font-bold text-zinc-900">
                  {quantity}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={handleIncrement}
                  aria-label="Aumentar cantidad"
                >
                  <PlusIcon className="size-3.5" />
                </Button>
              </div>

              <Button
                type="button"
                size="lg"
                disabled={!allOptionsSelected}
                onClick={handleAdd}
                className="flex-1 rounded-xl font-bold gap-2"
              >
                <ShoppingBagIcon className="size-4" />
                {allOptionsSelected ? 'Agregar al carrito' : 'Elige las opciones del paquete'}
              </Button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default ProductDetail;
