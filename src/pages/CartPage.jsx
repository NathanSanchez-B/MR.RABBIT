import { resolveProductImage, toCanonicalImageValue } from "../utils/resolveImage";
import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import {
  ShoppingBagIcon,
  Trash2Icon,
  MinusIcon,
  PlusIcon,
  TruckIcon,
  StoreIcon,
  ShieldCheckIcon,
  Loader2Icon
} from 'lucide-react';
import { toast } from 'sonner';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { auth, db } from '../services/firebase';
import { MOCK_PRODUCTS } from '../data/mockProducts';
import { BUSINESS_INFO } from '../data/businessInfo';
import { usePageMeta } from '../hooks/usePageMeta';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';

const DELIVERY_STORAGE_KEY = 'mr_rabbit_checkout_delivery_v1';

const rawDefaultShipping = Number(import.meta.env.VITE_DEFAULT_SHIPPING_COST ?? 165);
const DEFAULT_SHIPPING_COST =
  Number.isFinite(rawDefaultShipping) && rawDefaultShipping >= 0 ? rawDefaultShipping : 165;

const rawFreeThreshold = Number(import.meta.env.VITE_FREE_SHIPPING_THRESHOLD ?? 999);
const FREE_SHIPPING_THRESHOLD =
  Number.isFinite(rawFreeThreshold) && rawFreeThreshold >= 0 ? rawFreeThreshold : 999;

function loadDeliveryDraft() {
  if (typeof window === 'undefined') {
    return {
      deliveryMethod: '',
      recipientName: '',
      phone: '',
      street: '',
      neighborhood: '',
      postalCode: '',
      city: '',
      state: ''
    };
  }
  try {
    const saved = window.sessionStorage.getItem(DELIVERY_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') {
        return {
          deliveryMethod:
            parsed.deliveryMethod === 'pickup' || parsed.deliveryMethod === 'shipping'
              ? parsed.deliveryMethod
              : '',
          recipientName: String(parsed.recipientName || ''),
          phone: String(parsed.phone || ''),
          street: String(parsed.street || ''),
          neighborhood: String(parsed.neighborhood || ''),
          postalCode: String(parsed.postalCode || ''),
          city: String(parsed.city || ''),
          state: String(parsed.state || '')
        };
      }
    }
  } catch {
    // Ignorar errores de sessionStorage
  }
  return {
    deliveryMethod: '',
    recipientName: '',
    phone: '',
    street: '',
    neighborhood: '',
    postalCode: '',
    city: '',
    state: ''
  };
}

function mergeUserDefaults(draft, user) {
  if (!user) return draft;
  const addr =
    user.shippingAddress && typeof user.shippingAddress === 'object' ? user.shippingAddress : {};
  const cleanUserPhone = String(user.phoneNumber || '').replace(/\D/g, '').slice(-10);
  return {
    ...draft,
    recipientName: draft.recipientName || addr.recipientName || user.displayName || '',
    phone: draft.phone || cleanUserPhone || '',
    street: draft.street || addr.street || '',
    neighborhood: draft.neighborhood || addr.neighborhood || '',
    postalCode: draft.postalCode || addr.postalCode || '',
    city: draft.city || addr.city || '',
    state: draft.state || addr.state || ''
  };
}

function CartPage() {
  const { cartItems, updateQuantity, removeFromCart, replaceCartItems, cartTotal, clearCart } =
    useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSlowCheckout, setIsSlowCheckout] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const initialCartSnapshotRef = useRef(cartItems);
  const didSyncRef = useRef(false);

  usePageMeta({
    title: 'Carrito de Compras',
    description:
      'Revisa tus productos MR. RABBIT, selecciona retiro en Chihuahua o envío nacional y paga de forma segura con MercadoPago.',
    path: '/carrito'
  });

  const [deliveryForm, setDeliveryForm] = useState(() =>
    mergeUserDefaults(loadDeliveryDraft(), user)
  );
  const [hydratedUid, setHydratedUid] = useState(user?.uid || null);

  // Prellenar datos del perfil cuando el usuario inicia sesión sin usar efectos en cascada
  if (user?.uid && hydratedUid !== user.uid) {
    setHydratedUid(user.uid);
    setDeliveryForm((prev) => mergeUserDefaults(prev, user));
  }

  // Pre-calentar Render al abrir /carrito y sincronizar precios/stock/isActive desde Firestore
  useEffect(() => {
    const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';
    fetch(`${backendUrl}/api/status`).catch(() => {});

    if (didSyncRef.current) return undefined;
    const snapshotItems = initialCartSnapshotRef.current;
    if (!Array.isArray(snapshotItems) || snapshotItems.length === 0) {
      didSyncRef.current = true;
      return undefined;
    }

    let cancelled = false;
    const syncCartFromFirestore = async () => {
      try {
        const uniqueIds = Array.from(
          new Set(snapshotItems.map((item) => item.productId).filter(Boolean))
        );
        const docs = await Promise.all(
          uniqueIds.map((pid) => getDoc(doc(db, 'products', pid)))
        );
        if (cancelled) return;
        didSyncRef.current = true;

        const freshById = new Map();
        uniqueIds.forEach((pid, idx) => {
          const snap = docs[idx];
          if (snap.exists()) {
            freshById.set(pid, snap.data());
          } else if (import.meta.env.DEV) {
            const devFallback = MOCK_PRODUCTS.find((m) => m.productId === pid);
            if (devFallback) freshById.set(pid, devFallback);
          }
        });

        let hasChanges = false;
        const removedNames = [];
        const adjustedNames = [];
        const priceChangedNames = [];
        const remainingStockByProduct = new Map();

        freshById.forEach((data, pid) => {
          remainingStockByProduct.set(pid, Math.max(0, Number(data.stock) || 0));
        });

        const reconciled = [];
        for (const item of snapshotItems) {
          const fresh = freshById.get(item.productId);
          if (!fresh || fresh.isActive === false) {
            hasChanges = true;
            removedNames.push(item.name);
            continue;
          }

          const remaining = remainingStockByProduct.get(item.productId) ?? 0;
          if (remaining <= 0) {
            hasChanges = true;
            removedNames.push(item.name);
            continue;
          }

          const nextQty = Math.min(item.quantity, remaining);
          remainingStockByProduct.set(item.productId, remaining - nextQty);
          if (nextQty !== item.quantity) {
            hasChanges = true;
            adjustedNames.push(`${item.name} (${nextQty} uds.)`);
          }

          const freshPrice = Number(fresh.price);
          const validPrice =
            Number.isFinite(freshPrice) && freshPrice >= 0 ? freshPrice : Number(item.price || 0);
          if (Math.abs(validPrice - Number(item.price || 0)) > 0.005) {
            hasChanges = true;
            priceChangedNames.push(fresh.name || item.name);
          }

          const freshFreeShipping = Boolean(fresh.freeShipping);
          const freshStock = Math.max(0, Number(fresh.stock) || 0);
          const canonicalImg = toCanonicalImageValue(fresh.imageUrl || item.imageUrl);

          if (
            freshFreeShipping !== Boolean(item.freeShipping) ||
            freshStock !== Number(item.stock) ||
            canonicalImg !== item.imageUrl ||
            (fresh.name && fresh.name !== item.name)
          ) {
            hasChanges = true;
          }

          reconciled.push({
            ...item,
            name: fresh.name || item.name,
            price: validPrice,
            stock: freshStock,
            freeShipping: freshFreeShipping,
            imageUrl: canonicalImg,
            quantity: nextQty
          });
        }

        if (hasChanges) {
          replaceCartItems(reconciled);
          if (removedNames.length > 0) {
            toast.warning(
              `Se retiraron productos agotados o no disponibles: ${removedNames.join(', ')}.`
            );
          }
          if (adjustedNames.length > 0) {
            toast.warning(
              `Se ajustó la cantidad según el stock actual: ${adjustedNames.join(', ')}.`
            );
          }
          if (priceChangedNames.length > 0) {
            toast.info(
              `Se actualizaron los precios vigentes de: ${priceChangedNames.join(', ')}.`
            );
          }
        }
      } catch (err) {
        console.error('[CartPage] No se pudo sincronizar el carrito con Firestore:', err);
      }
    };

    syncCartFromFirestore();
    return () => {
      cancelled = true;
    };
  }, [replaceCartItems]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.sessionStorage.setItem(DELIVERY_STORAGE_KEY, JSON.stringify(deliveryForm));
    } catch {
      // Ignorar errores de cuota
    }
  }, [deliveryForm]);

  const updateField = (field, value) => {
    setDeliveryForm((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  // Envío gratis solo si TODOS los productos del carrito son paquetes con freeShipping
  // o si el subtotal alcanza el monto mínimo configurado.
  const allItemsFreeShipping =
    cartItems.length > 0 && cartItems.every((item) => Boolean(item.freeShipping));
  const qualifiesFreeShipping = allItemsFreeShipping || cartTotal >= FREE_SHIPPING_THRESHOLD;

  const estimatedShipping =
    deliveryForm.deliveryMethod === 'shipping'
      ? qualifiesFreeShipping
        ? 0
        : DEFAULT_SHIPPING_COST
      : 0;

  const estimatedGrandTotal = cartTotal + estimatedShipping;

  const buildValidatedDeliveryPayload = () => {
    const {
      deliveryMethod,
      recipientName,
      phone,
      street,
      neighborhood,
      postalCode,
      city,
      state
    } = deliveryForm;

    if (deliveryMethod !== 'pickup' && deliveryMethod !== 'shipping') {
      toast.warning('Selecciona una modalidad de entrega (Retiro en sucursal o Envío nacional).');
      return null;
    }

    const cleanName = recipientName.trim();
    if (cleanName.length < 3) {
      toast.warning('Ingresa el nombre completo de la persona que recibe o recoge el pedido.');
      return null;
    }

    const cleanPhone = phone.replace(/\D/g, '');
    if (!/^\d{10}$/.test(cleanPhone)) {
      toast.warning('Ingresa un número de teléfono válido a 10 dígitos.');
      return null;
    }

    if (deliveryMethod === 'pickup') {
      return {
        method: 'pickup',
        recipientName: cleanName,
        phone: cleanPhone
      };
    }

    const cleanStreet = street.trim();
    const cleanNeighborhood = neighborhood.trim();
    const cleanPostalCode = postalCode.replace(/\D/g, '');
    const cleanCity = city.trim();
    const cleanState = state.trim();

    if (cleanStreet.length < 3) {
      toast.warning('Ingresa la calle y número para el envío.');
      return null;
    }
    if (cleanNeighborhood.length < 2) {
      toast.warning('Ingresa la colonia para el envío.');
      return null;
    }
    if (!/^\d{5}$/.test(cleanPostalCode)) {
      toast.warning('Ingresa un código postal válido de 5 dígitos.');
      return null;
    }
    if (cleanCity.length < 2) {
      toast.warning('Ingresa la ciudad o municipio para el envío.');
      return null;
    }
    if (cleanState.length < 2) {
      toast.warning('Ingresa el estado para el envío.');
      return null;
    }

    return {
      method: 'shipping',
      phone: cleanPhone,
      shippingAddress: {
        recipientName: cleanName,
        street: cleanStreet,
        neighborhood: cleanNeighborhood,
        postalCode: cleanPostalCode,
        city: cleanCity,
        state: cleanState
      }
    };
  };

  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      toast.warning('El carrito está vacío.');
      return;
    }

    const deliveryPayload = buildValidatedDeliveryPayload();
    if (!deliveryPayload) {
      return;
    }

    if (!acceptedTerms) {
      toast.warning(
        'Debes aceptar los Términos y Condiciones y el Aviso de Privacidad antes de proceder al pago.'
      );
      return;
    }

    if (!user) {
      navigate('/login?redirect=carrito');
      return;
    }

    setIsProcessing(true);
    setIsSlowCheckout(false);
    const slowTimerId = window.setTimeout(() => {
      setIsSlowCheckout(true);
    }, 4000);
    const controller = new AbortController();
    const abortTimerId = window.setTimeout(() => {
      controller.abort();
    }, 45000);

    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';
      if (!auth.currentUser) {
        navigate('/login?redirect=carrito');
        return;
      }
      // El backend identifica al comprador con este token y recalcula precios y envío en el servidor
      const idToken = await auth.currentUser.getIdToken();
      const response = await fetch(`${backendUrl}/api/checkout`, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`
        },
        body: JSON.stringify({
          items: cartItems.map(({ productId, name, quantity, selectedOptions }) => ({
            productId,
            name,
            quantity,
            ...(selectedOptions ? { selectedOptions } : {})
          })),
          delivery: deliveryPayload
        })
      });
      if (response.status === 401) {
        navigate('/login?redirect=carrito');
        return;
      }
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data.init_point) {
        window.location.href = data.init_point;
      } else {
        throw new Error('No se recibió la URL de pago init_point.');
      }
    } catch (e) {
      console.error('Error al conectar con el servidor:', e);
      if (e?.name === 'AbortError') {
        toast.error(
          'El servidor de pagos tardó más de 45 segundos en responder. Inténtalo de nuevo en un momento.'
        );
      } else {
        toast.error(`Hubo un error al iniciar el proceso de pago: ${e.message}`);
      }
    } finally {
      window.clearTimeout(slowTimerId);
      window.clearTimeout(abortTimerId);
      setIsProcessing(false);
      setIsSlowCheckout(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-16 pb-24 text-center">
        <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-3xl bg-[#faf7fc] text-[#8e22bb]">
          <ShoppingBagIcon className="size-10" />
        </div>
        <h2 className="text-2xl font-black text-[#1e082b] mb-2">Tu carrito está vacío</h2>
        <p className="text-sm text-zinc-500 mb-6">
          Explora nuestras fórmulas de Conejina, snacks botánicos y paquetes con envío gratis.
        </p>
        <Button
          asChild
          size="lg"
          className="rounded-full bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold px-7"
        >
          <Link to="/catalogo" className="no-underline">
            Ver Catálogo
          </Link>
        </Button>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pt-8 pb-24 sm:px-6 lg:px-8">
      <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#1e082b] mb-6 sm:mb-8">
        Carrito de Compras
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Columna Izquierda: Ítems + Modalidad de Entrega y Dirección */}
        <section className="lg:col-span-8 space-y-6 min-w-0">
          <div className="space-y-3.5">
            {cartItems.map((item) => {
              const lineId = item.cartItemId || item.productId;
              const hasOptions =
                item.selectedOptions &&
                typeof item.selectedOptions === 'object' &&
                Object.keys(item.selectedOptions).length > 0;

              return (
                <article
                  key={lineId}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[22px] border border-zinc-200 bg-white p-3.5 sm:p-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <Link
                      to={`/producto/${item.productId}`}
                      className="size-20 shrink-0 overflow-hidden rounded-2xl border border-zinc-100 bg-white p-1.5 no-underline"
                    >
                      <img
                        src={resolveProductImage(item)}
                        alt={item.name}
                        className="h-full w-full object-contain"
                      />
                    </Link>

                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-black uppercase tracking-wider text-[#8e22bb]">
                          {item.petType}
                        </span>
                        {item.freeShipping && (
                          <Badge
                            variant="secondary"
                            className="rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] px-2 py-0 gap-1"
                          >
                            <TruckIcon className="size-2.5" />
                            Envío Gratis
                          </Badge>
                        )}
                      </div>

                      <h4 className="text-sm sm:text-base font-extrabold text-[#1e082b] leading-snug m-0 break-words">
                        <Link
                          to={`/producto/${item.productId}`}
                          className="text-[#1e082b] hover:text-[#8e22bb] no-underline"
                        >
                          {item.name}
                        </Link>
                      </h4>

                      <p className="text-xs font-medium text-zinc-500 m-0">
                        ${Number(item.price || 0).toFixed(2)} MXN c/u
                      </p>

                      {hasOptions && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {Object.entries(item.selectedOptions).map(([optLabel, optValue]) => (
                            <Badge
                              key={optLabel}
                              variant="outline"
                              className="text-[11px] font-normal bg-[#faf7fc] border-purple-200 whitespace-normal text-left"
                            >
                              <span className="font-semibold text-[#1e082b]">{optLabel}:</span>{' '}
                              {optValue}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 sm:gap-4 pt-3 sm:pt-0 border-t sm:border-t-0 border-zinc-100 shrink-0">
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2 py-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        aria-label="Disminuir cantidad"
                        className="rounded-full size-7"
                        onClick={() => updateQuantity(lineId, item.quantity - 1)}
                      >
                        <MinusIcon className="size-3.5" />
                      </Button>
                      <span className="min-w-[2ch] text-center text-sm font-bold text-[#1e082b]">
                        {item.quantity}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        aria-label="Aumentar cantidad"
                        className="rounded-full size-7"
                        onClick={() => updateQuantity(lineId, item.quantity + 1)}
                      >
                        <PlusIcon className="size-3.5" />
                      </Button>
                    </div>

                    <div className="flex items-center gap-2 ml-auto sm:ml-0">
                      <span className="text-sm font-black text-[#1e082b] font-mono whitespace-nowrap">
                        ${(Number(item.price || 0) * item.quantity).toFixed(2)} MXN
                      </span>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Eliminar ${item.name}`}
                        onClick={() => removeFromCart(lineId)}
                        className="text-zinc-400 hover:text-destructive rounded-full"
                      >
                        <Trash2Icon className="size-4" />
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={clearCart}
              >
                Vaciar Carrito
              </Button>
              <Button asChild variant="ghost" size="sm" className="rounded-full">
                <Link to="/catalogo" className="no-underline">
                  &larr; Seguir Comprando
                </Link>
              </Button>
            </div>
          </div>

          {/* Selector Obligatorio de Entrega y Datos de Contacto / Dirección */}
          <div className="rounded-[24px] border border-zinc-200 bg-white p-5 sm:p-6 space-y-5">
            <div>
              <span className="text-[11px] font-black uppercase tracking-wider text-[#8e22bb] block mb-1">
                Paso obligatorio antes de pagar
              </span>
              <h2 className="text-lg sm:text-xl font-black text-[#1e082b] m-0">
                Modalidad de entrega y datos de contacto
              </h2>
            </div>

            <div
              role="radiogroup"
              aria-label="Modalidad de entrega"
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              <button
                type="button"
                role="radio"
                aria-checked={deliveryForm.deliveryMethod === 'pickup'}
                onClick={() => updateField('deliveryMethod', 'pickup')}
                className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-colors ${
                  deliveryForm.deliveryMethod === 'pickup'
                    ? 'border-[#8e22bb] bg-[#faf7fc] ring-2 ring-[#8e22bb]/15'
                    : 'border-zinc-200 bg-white hover:border-purple-300'
                }`}
              >
                <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-[#8e22bb]">
                  <StoreIcon className="size-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-[#1e082b]">
                      Retiro en sucursal
                    </span>
                    <Badge
                      variant="secondary"
                      className="rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold shrink-0"
                    >
                      $0 MXN
                    </Badge>
                  </div>
                  <p className="text-xs text-zinc-600 mt-1 m-0 leading-relaxed">
                    Recoge sin costo en Chihuahua, Chih. ({BUSINESS_INFO.pickupHours}).
                  </p>
                </div>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={deliveryForm.deliveryMethod === 'shipping'}
                onClick={() => updateField('deliveryMethod', 'shipping')}
                className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-colors ${
                  deliveryForm.deliveryMethod === 'shipping'
                    ? 'border-[#8e22bb] bg-[#faf7fc] ring-2 ring-[#8e22bb]/15'
                    : 'border-zinc-200 bg-white hover:border-purple-300'
                }`}
              >
                <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <TruckIcon className="size-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-[#1e082b]">
                      Envío a domicilio nacional
                    </span>
                    <Badge
                      variant="secondary"
                      className={`rounded-full text-[10px] font-bold shrink-0 ${
                        qualifiesFreeShipping
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-zinc-100 text-zinc-800 border border-zinc-200'
                      }`}
                    >
                      {qualifiesFreeShipping ? 'Gratis' : `$${DEFAULT_SHIPPING_COST} MXN`}
                    </Badge>
                  </div>
                  <p className="text-xs text-zinc-600 mt-1 m-0 leading-relaxed">
                    Paquetería a toda la República Mexicana (gratis en compra exclusiva de paquetes
                    con envío incluido o desde ${FREE_SHIPPING_THRESHOLD} MXN).
                  </p>
                </div>
              </button>
            </div>

            {deliveryForm.deliveryMethod !== '' && (
              <div className="pt-3 border-t border-zinc-100 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="grid gap-1.5">
                  <Label htmlFor="checkout-name" className="text-xs font-bold text-zinc-800">
                    {deliveryForm.deliveryMethod === 'pickup'
                      ? 'Nombre completo de quien recoge *'
                      : 'Nombre completo de quien recibe *'}
                  </Label>
                  <Input
                    id="checkout-name"
                    type="text"
                    autoComplete="name"
                    maxLength={120}
                    placeholder="Ej. Ana Sofía Morales"
                    value={deliveryForm.recipientName}
                    onChange={(e) => updateField('recipientName', e.target.value)}
                    required
                    className="rounded-xl"
                  />
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="checkout-phone" className="text-xs font-bold text-zinc-800">
                    Teléfono celular (10 dígitos) *
                  </Label>
                  <Input
                    id="checkout-phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    maxLength={10}
                    placeholder="Ej. 6141234567"
                    value={deliveryForm.phone}
                    onChange={(e) =>
                      updateField('phone', e.target.value.replace(/\D/g, '').slice(0, 10))
                    }
                    required
                    className="rounded-xl font-mono"
                  />
                </div>

                {deliveryForm.deliveryMethod === 'shipping' && (
                  <>
                    <div className="grid gap-1.5 sm:col-span-2">
                      <Label htmlFor="checkout-street" className="text-xs font-bold text-zinc-800">
                        Calle y número (exterior e interior) *
                      </Label>
                      <Input
                        id="checkout-street"
                        type="text"
                        autoComplete="street-address"
                        maxLength={160}
                        placeholder="Ej. Av. Universidad 1420 Int. 3"
                        value={deliveryForm.street}
                        onChange={(e) => updateField('street', e.target.value)}
                        required
                        className="rounded-xl"
                      />
                    </div>

                    <div className="grid gap-1.5">
                      <Label
                        htmlFor="checkout-neighborhood"
                        className="text-xs font-bold text-zinc-800"
                      >
                        Colonia / Fraccionamiento *
                      </Label>
                      <Input
                        id="checkout-neighborhood"
                        type="text"
                        maxLength={120}
                        placeholder="Ej. San Felipe"
                        value={deliveryForm.neighborhood}
                        onChange={(e) => updateField('neighborhood', e.target.value)}
                        required
                        className="rounded-xl"
                      />
                    </div>

                    <div className="grid gap-1.5">
                      <Label htmlFor="checkout-zip" className="text-xs font-bold text-zinc-800">
                        Código Postal (5 dígitos) *
                      </Label>
                      <Input
                        id="checkout-zip"
                        type="text"
                        inputMode="numeric"
                        autoComplete="postal-code"
                        maxLength={5}
                        placeholder="Ej. 31203"
                        value={deliveryForm.postalCode}
                        onChange={(e) =>
                          updateField('postalCode', e.target.value.replace(/\D/g, '').slice(0, 5))
                        }
                        required
                        className="rounded-xl font-mono"
                      />
                    </div>

                    <div className="grid gap-1.5">
                      <Label htmlFor="checkout-city" className="text-xs font-bold text-zinc-800">
                        Ciudad / Municipio *
                      </Label>
                      <Input
                        id="checkout-city"
                        type="text"
                        autoComplete="address-level2"
                        maxLength={100}
                        placeholder="Ej. Chihuahua"
                        value={deliveryForm.city}
                        onChange={(e) => updateField('city', e.target.value)}
                        required
                        className="rounded-xl"
                      />
                    </div>

                    <div className="grid gap-1.5">
                      <Label htmlFor="checkout-state" className="text-xs font-bold text-zinc-800">
                        Estado *
                      </Label>
                      <Input
                        id="checkout-state"
                        type="text"
                        autoComplete="address-level1"
                        maxLength={80}
                        placeholder="Ej. Chihuahua"
                        value={deliveryForm.state}
                        onChange={(e) => updateField('state', e.target.value)}
                        required
                        className="rounded-xl"
                      />
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Resumen del Pedido */}
        <aside className="lg:col-span-4 rounded-[24px] border border-zinc-200 bg-white p-5 sm:p-6 space-y-4">
          <h3 className="text-lg font-black text-[#1e082b] m-0">Resumen de compra</h3>

          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between gap-2 text-zinc-600">
              <span>Subtotal productos</span>
              <span className="font-mono font-semibold whitespace-nowrap">
                ${cartTotal.toFixed(2)} MXN
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 text-zinc-600">
              <span className="inline-flex items-center gap-1">
                <TruckIcon className="size-3.5 shrink-0 text-[#8e22bb]" />
                Envío
              </span>
              {deliveryForm.deliveryMethod === '' ? (
                <span className="text-xs font-semibold text-amber-700 text-right">
                  Elige modalidad
                </span>
              ) : deliveryForm.deliveryMethod === 'pickup' ? (
                <span className="font-mono font-semibold text-emerald-700 whitespace-nowrap">
                  $0.00 MXN (Sucursal)
                </span>
              ) : qualifiesFreeShipping ? (
                <span className="font-mono font-semibold text-emerald-700 whitespace-nowrap">
                  Gratis ($0.00 MXN)
                </span>
              ) : (
                <span className="font-mono font-semibold whitespace-nowrap">
                  ${DEFAULT_SHIPPING_COST.toFixed(2)} MXN
                </span>
              )}
            </div>

            {deliveryForm.deliveryMethod === 'shipping' && !qualifiesFreeShipping && (
              <p className="text-xs text-zinc-500 m-0 pt-0.5">
                Agrega{' '}
                <strong className="text-[#1e082b]">
                  ${Math.max(0, FREE_SHIPPING_THRESHOLD - cartTotal).toFixed(2)} MXN
                </strong>{' '}
                más en productos para obtener envío nacional gratis.
              </p>
            )}
          </div>

          <div className="border-t border-zinc-200 pt-3 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-base font-bold text-[#1e082b]">Total</span>
              <span className="text-xl font-black text-[#1e082b] font-mono whitespace-nowrap">
                ${estimatedGrandTotal.toFixed(2)} MXN
              </span>
            </div>
            <p className="text-[11px] text-zinc-500 m-0">
              Precios en Pesos Mexicanos ($ MXN) con IVA incluido.
            </p>
          </div>

          <div className="rounded-2xl bg-zinc-50 border border-zinc-200/70 p-3 flex items-center gap-2 text-xs text-zinc-600">
            <ShieldCheckIcon className="size-4 text-[#8e22bb] shrink-0" />
            <span>
              Transacción procesada por MercadoPago (vigencia de referencia de pago: 24 horas).
            </span>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl border border-zinc-200/80 bg-[#faf7fc] p-3 text-xs text-zinc-700">
            <Checkbox
              id="checkout-accept-terms"
              checked={acceptedTerms}
              onCheckedChange={(checked) => setAcceptedTerms(Boolean(checked))}
              className="mt-0.5"
            />
            <Label
              htmlFor="checkout-accept-terms"
              className="cursor-pointer text-xs font-normal leading-relaxed text-zinc-700"
            >
              He leído y acepto los{' '}
              <Link
                to="/terminos-y-condiciones"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#8e22bb] hover:underline"
              >
                Términos y Condiciones
              </Link>
              , el{' '}
              <Link
                to="/aviso-de-privacidad"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#8e22bb] hover:underline"
              >
                Aviso de Privacidad
              </Link>{' '}
              y las políticas de{' '}
              <Link
                to="/politica-de-envios"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#8e22bb] hover:underline"
              >
                Envíos
              </Link>{' '}
              y{' '}
              <Link
                to="/politica-de-devoluciones"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#8e22bb] hover:underline"
              >
                Devoluciones
              </Link>
              .
            </Label>
          </div>

          {isProcessing && isSlowCheckout && (
            <div className="rounded-2xl border border-purple-200 bg-[#faf7fc] p-3 text-xs text-[#1e082b] leading-relaxed">
              <strong className="font-bold text-[#8e22bb] block mb-0.5">
                Conectando con MercadoPago...
              </strong>
              El servidor seguro está despertando. Esto puede demorar unos segundos; por favor no
              cierres ni recargues esta ventana.
            </div>
          )}

          <Button
            type="button"
            size="lg"
            className="w-full min-h-[48px] rounded-full bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold gap-2"
            onClick={handleCheckout}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <>
                <Loader2Icon className="size-4 animate-spin shrink-0" />
                Procesando...
              </>
            ) : (
              'Proceder al Pago'
            )}
          </Button>
        </aside>
      </div>
    </main>
  );
}

export default CartPage;
