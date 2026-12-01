import { resolveProductImage } from "../utils/resolveImage";
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShoppingBagIcon,
  Trash2Icon,
  MinusIcon,
  PlusIcon,
  TruckIcon,
  ShieldCheckIcon
} from 'lucide-react';
import { toast } from 'sonner';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { auth } from '../services/firebase';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

function CartPage() {
  const { cartItems, updateQuantity, removeFromCart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);

  const hasFreeShippingItem = cartItems.some((item) => Boolean(item.freeShipping));

  const handleCheckout = async () => {
    if (!user) {
      navigate('/login?redirect=carrito');
      return;
    }

    if (cartItems.length === 0) {
      toast.warning('El carrito está vacío.');
      return;
    }

    setIsProcessing(true);
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';
      if (!auth.currentUser) {
        navigate('/login?redirect=carrito');
        return;
      }
      // El backend identifica al comprador con este token (no con datos del body)
      const idToken = await auth.currentUser.getIdToken();
      const response = await fetch(`${backendUrl}/api/checkout`, {
        method: 'POST',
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
          }))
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
      toast.error(`Hubo un error al iniciar el proceso de pago: ${e.message}`);
    } finally {
      setIsProcessing(false);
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
        {/* Lista de Ítems */}
        <section className="lg:col-span-8 space-y-3.5 min-w-0">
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
        </section>

        {/* Resumen del Pedido */}
        <aside className="lg:col-span-4 rounded-[24px] border border-zinc-200 bg-white p-5 sm:p-6 space-y-4">
          <h3 className="text-lg font-black text-[#1e082b] m-0">Resumen de compra</h3>

          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between gap-2 text-zinc-600">
              <span>Subtotal</span>
              <span className="font-mono font-semibold whitespace-nowrap">
                ${cartTotal.toFixed(2)} MXN
              </span>
            </div>

            {hasFreeShippingItem && (
              <div className="flex items-center justify-between gap-2 text-emerald-700 font-semibold">
                <span className="inline-flex items-center gap-1">
                  <TruckIcon className="size-3.5 shrink-0" />
                  Beneficio Paquete
                </span>
                <span className="text-right">Envío Gratis incluido</span>
              </div>
            )}
          </div>

          <div className="border-t border-zinc-200 pt-3 flex items-center justify-between gap-2">
            <span className="text-base font-bold text-[#1e082b]">Total</span>
            <span className="text-xl font-black text-[#1e082b] font-mono whitespace-nowrap">
              ${cartTotal.toFixed(2)} MXN
            </span>
          </div>

          <div className="rounded-2xl bg-zinc-50 border border-zinc-200/70 p-3 flex items-center gap-2 text-xs text-zinc-600">
            <ShieldCheckIcon className="size-4 text-[#8e22bb] shrink-0" />
            <span>Transacción procesada de forma segura por MercadoPago.</span>
          </div>

          <Button
            type="button"
            size="lg"
            className="w-full min-h-[48px] rounded-full bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold"
            onClick={handleCheckout}
            disabled={isProcessing}
          >
            {isProcessing ? 'Procesando...' : 'Proceder al Pago'}
          </Button>
        </aside>
      </div>
    </main>
  );
}

export default CartPage;
