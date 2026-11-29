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
import './CartPage.css';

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
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="mx-auto mb-6 flex size-20 items-center justify-center rounded-3xl bg-purple-50 text-primary">
          <ShoppingBagIcon className="size-10" />
        </div>
        <h2 className="text-2xl font-extrabold text-zinc-950 mb-2">Tu carrito está vacío</h2>
        <p className="text-sm text-zinc-500 mb-6">
          Explora nuestras fórmulas de Conejina, snacks botánicos y paquetes con envío gratis.
        </p>
        <Button asChild size="lg" className="rounded-xl font-bold">
          <Link to="/catalogo" className="no-underline">
            Ver Catálogo
          </Link>
        </Button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-zinc-950 tracking-tight mb-8">
        Carrito de Compras
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Lista de Ítems */}
        <section className="lg:col-span-8 space-y-4">
          {cartItems.map((item) => {
            const lineId = item.cartItemId || item.productId;
            const hasOptions =
              item.selectedOptions &&
              typeof item.selectedOptions === 'object' &&
              Object.keys(item.selectedOptions).length > 0;

            return (
              <article
                key={lineId}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs"
              >
                <div className="flex items-start gap-4">
                  <Link
                    to={`/producto/${item.productId}`}
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-zinc-100 no-underline"
                  >
                    <img
                      src={resolveProductImage(item)}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                        {item.petType}
                      </span>
                      {item.freeShipping && (
                        <Badge
                          variant="secondary"
                          className="bg-emerald-500/15 text-emerald-800 border-emerald-300 text-[10px] px-1.5 py-0 gap-1"
                        >
                          <TruckIcon className="size-2.5" />
                          Envío Gratis
                        </Badge>
                      )}
                    </div>

                    <h4 className="text-base font-bold text-zinc-900 m-0">
                      <Link
                        to={`/producto/${item.productId}`}
                        className="text-zinc-900 hover:text-primary no-underline"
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
                            className="text-[11px] font-normal bg-purple-50/50 border-purple-200"
                          >
                            <span className="font-semibold text-zinc-900">{optLabel}:</span>{' '}
                            {optValue}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 pt-3 sm:pt-0 border-t sm:border-t-0 border-zinc-100">
                  <div className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-2.5 py-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label="Disminuir cantidad"
                      onClick={() => updateQuantity(lineId, item.quantity - 1)}
                    >
                      <MinusIcon className="size-3" />
                    </Button>
                    <span className="min-w-[2ch] text-center text-sm font-bold text-zinc-900">
                      {item.quantity}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label="Aumentar cantidad"
                      onClick={() => updateQuantity(lineId, item.quantity + 1)}
                    >
                      <PlusIcon className="size-3" />
                    </Button>
                  </div>

                  <div className="text-right min-w-[100px]">
                    <span className="block text-sm font-extrabold text-zinc-950 font-mono">
                      ${(Number(item.price || 0) * item.quantity).toFixed(2)} MXN
                    </span>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Eliminar ${item.name}`}
                    onClick={() => removeFromCart(lineId)}
                    className="text-zinc-400 hover:text-destructive"
                  >
                    <Trash2Icon className="size-4" />
                  </Button>
                </div>
              </article>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={clearCart}>
              Vaciar Carrito
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link to="/catalogo" className="no-underline">
                &larr; Seguir Comprando
              </Link>
            </Button>
          </div>
        </section>

        {/* Resumen del Pedido */}
        <aside className="lg:col-span-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs space-y-4">
          <h3 className="text-lg font-extrabold text-zinc-950 m-0">Resumen de compra</h3>

          <div className="space-y-2 text-sm">
            <div className="flex items-center justify-between text-zinc-600">
              <span>Subtotal</span>
              <span className="font-mono font-semibold">${cartTotal.toFixed(2)} MXN</span>
            </div>

            {hasFreeShippingItem && (
              <div className="flex items-center justify-between text-emerald-700 font-semibold">
                <span className="inline-flex items-center gap-1">
                  <TruckIcon className="size-3.5" />
                  Beneficio Paquete
                </span>
                <span>Envío Gratis incluido</span>
              </div>
            )}
          </div>

          <div className="border-t border-zinc-200 pt-3 flex items-center justify-between">
            <span className="text-base font-bold text-zinc-900">Total</span>
            <span className="text-xl font-extrabold text-zinc-950 font-mono">
              ${cartTotal.toFixed(2)} MXN
            </span>
          </div>

          <div className="rounded-xl bg-zinc-50 border border-zinc-200/70 p-3 flex items-center gap-2 text-xs text-zinc-600">
            <ShieldCheckIcon className="size-4 text-primary shrink-0" />
            <span>Transacción procesada de forma segura por MercadoPago.</span>
          </div>

          <Button
            type="button"
            size="lg"
            className="w-full rounded-xl font-bold"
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
