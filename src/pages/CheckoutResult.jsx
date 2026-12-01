import { useEffect, useRef, useState } from 'react';
import { useSearchParams, Link, useLocation } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import {
  CheckCircle2Icon,
  XCircleIcon,
  ClockIcon,
  ShoppingBagIcon,
  ArrowRightIcon,
  StoreIcon
} from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { db } from '../services/firebase';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

function CheckoutResult() {
  const { clearCart } = useCart();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const [order, setOrder] = useState(null);
  const cartCleared = useRef(false);

  const path = location.pathname;
  let status = 'pendiente';
  if (path.includes('exito')) status = 'exito';
  if (path.includes('fallo')) status = 'fallo';

  // La orden la crea el backend; el external_reference de MercadoPago es su ID.
  const orderId = searchParams.get('external_reference');
  const prefId = orderId || searchParams.get('preference_id') || 'No disponible';
  const amount = order?.total ?? 0;
  // El estado confiable es el de Firestore (lo actualiza el webhook), no el de la URL.
  const isConfirmed = order?.status === 'pagado';
  const orderStatusLabel = !orderId
    ? 'No disponible'
    : !order
      ? 'Consultando...'
      : isConfirmed
        ? 'Pagado (confirmado)'
        : 'En confirmación';

  // Se limpia el carrito cuando MercadoPago regresó con éxito o la orden ya figura pagada.
  useEffect(() => {
    if ((status === 'exito' || isConfirmed) && !cartCleared.current) {
      cartCleared.current = true;
      clearCart();
    }
  }, [status, isConfirmed, clearCart]);

  // Lectura (solo lectura) de la orden para mostrar datos confiables del servidor.
  useEffect(() => {
    if (!orderId || !user) return;
    let cancelled = false;
    getDoc(doc(db, 'orders', orderId))
      .then((snap) => {
        if (!cancelled && snap.exists()) setOrder(snap.data());
      })
      .catch((err) => console.error('[CheckoutResult] No se pudo leer la orden:', err));
    return () => {
      cancelled = true;
    };
  }, [orderId, user]);

  return (
    <main className="mx-auto flex min-h-[75vh] max-w-2xl flex-col items-center justify-center px-4 py-14 pb-24 sm:px-6">
      <div className="w-full rounded-3xl border border-zinc-200 bg-white p-7 sm:p-10 shadow-sm space-y-6">
        {status === 'exito' && (
          <>
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="flex size-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <CheckCircle2Icon className="size-9" />
              </div>
              <Badge className="bg-emerald-600 text-white hover:bg-emerald-600 font-bold">
                Transacción Exitosa
              </Badge>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 m-0">
                Pago aprobado
              </h1>
              <p className="text-sm text-zinc-600 max-w-md leading-relaxed m-0">
                {isConfirmed
                  ? 'El pago fue confirmado por MercadoPago y tu pedido está registrado en el sistema.'
                  : 'MercadoPago aprobó tu pago. Estamos terminando de confirmarlo; tu pedido aparecerá como pagado en unos momentos.'}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-5 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-500">Referencia de orden:</span>
                <code className="rounded-md bg-white px-2 py-0.5 text-xs font-mono font-bold text-zinc-900 border border-zinc-200">
                  {prefId}
                </code>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-zinc-200/70 pt-2.5">
                <span className="text-zinc-500">Estado del pedido:</span>
                <Badge variant={isConfirmed ? 'default' : 'secondary'} className="font-bold">
                  {orderStatusLabel}
                </Badge>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-zinc-200/70 pt-2.5">
                <span className="text-zinc-500">Total pagado:</span>
                <strong className="font-mono text-base font-extrabold text-zinc-950">
                  ${parseFloat(amount).toFixed(2)} MXN
                </strong>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-zinc-200/70 pt-2.5">
                <span className="text-zinc-500">Modalidad de entrega:</span>
                <span className="inline-flex items-center gap-1.5 font-bold text-zinc-900">
                  <StoreIcon className="size-4 text-primary" />
                  {order?.metodoEntrega || 'Retiro en Tienda'}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border-l-4 border-l-primary border border-purple-200/80 bg-purple-50/40 p-4 space-y-2 text-xs text-zinc-700">
              <strong className="block text-sm font-bold text-zinc-950">
                Instrucciones de seguimiento y entrega:
              </strong>
              <p className="m-0 leading-relaxed">
                1. Acude a nuestra sucursal física en Chihuahua en el horario de atención establecido (o coordina tu envío si adquiriste un paquete con envío gratis).
              </p>
              <p className="m-0 leading-relaxed">
                2. Presenta la referencia digital de tu compra (
                <code className="font-mono font-bold text-primary">{prefId}</code>) o este comprobante desde tu móvil.
              </p>
              <p className="m-0 leading-relaxed">
                3. Nuestro personal validará la referencia y te entregará tus productos empacados y listos.
              </p>
            </div>
          </>
        )}

        {status === 'fallo' && (
          <>
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="flex size-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                <XCircleIcon className="size-9" />
              </div>
              <Badge variant="destructive" className="font-bold">
                Transacción Declinada
              </Badge>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 m-0">
                Pago rechazado
              </h1>
              <p className="text-sm text-zinc-600 max-w-md leading-relaxed m-0">
                La transacción ha sido declinada por la entidad emisora del pago. Verifica tus fondos o intenta con un método alternativo.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 flex items-center justify-between text-sm">
              <span className="text-zinc-500">Monto intentado:</span>
              <strong className="font-mono font-extrabold text-zinc-950">
                ${parseFloat(amount).toFixed(2)} MXN
              </strong>
            </div>

            <Button asChild size="lg" className="w-full rounded-xl font-bold gap-2">
              <Link to="/carrito" className="no-underline">
                <ShoppingBagIcon className="size-4" />
                Reintentar desde el carrito
              </Link>
            </Button>
          </>
        )}

        {status === 'pendiente' && (
          <>
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="flex size-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                <ClockIcon className="size-9" />
              </div>
              <Badge className="bg-amber-500 text-zinc-950 hover:bg-amber-500 font-bold">
                En Verificación
              </Badge>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 m-0">
                Pago pendiente
              </h1>
              <p className="text-sm text-zinc-600 max-w-md leading-relaxed m-0">
                La acreditación del importe está siendo verificada por MercadoPago. En cuanto se confirme, tu pedido cambiará automáticamente a pagado.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-5 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-500">Referencia:</span>
                <code className="rounded-md bg-white px-2 py-0.5 text-xs font-mono font-bold text-zinc-900 border border-zinc-200">
                  {prefId}
                </code>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-zinc-200/70 pt-2.5">
                <span className="text-zinc-500">Estado del pedido:</span>
                <Badge variant="secondary" className="font-bold">
                  {orderStatusLabel}
                </Badge>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-zinc-200/70 pt-2.5">
                <span className="text-zinc-500">Total estimado:</span>
                <strong className="font-mono text-base font-extrabold text-zinc-950">
                  ${parseFloat(amount).toFixed(2)} MXN
                </strong>
              </div>
            </div>
          </>
        )}

        <div className="pt-2 border-t border-zinc-100 flex justify-center">
          <Button asChild variant="outline" className="rounded-xl font-bold gap-2">
            <Link to="/catalogo" className="no-underline">
              Volver al catálogo
              <ArrowRightIcon className="size-4" />
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}

export default CheckoutResult;
