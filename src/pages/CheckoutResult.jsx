import { useEffect, useRef, useState } from 'react';
import { useSearchParams, Link, useLocation } from 'react-router-dom';
import { doc, onSnapshot } from 'firebase/firestore';
import {
  CheckCircle2Icon,
  XCircleIcon,
  ClockIcon,
  ShoppingBagIcon,
  ArrowRightIcon,
  StoreIcon,
  TruckIcon,
  PackageCheckIcon
} from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { db } from '../services/firebase';
import { BUSINESS_INFO } from '../data/businessInfo';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const CONFIRMED_STATUSES = new Set(['pagado', 'en_preparacion', 'enviado', 'entregado']);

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
  const hasLoadedAmount = order !== null && Number.isFinite(Number(order.total));
  const amount = hasLoadedAmount ? Number(order.total) : null;

  const isConfirmed = CONFIRMED_STATUSES.has(order?.status);
  const isCancelled = order?.status === 'cancelado';
  const orderStatusLabel = !orderId
    ? 'No disponible'
    : !order
      ? 'Consultando...'
      : isConfirmed
        ? 'Pagado (confirmado)'
        : isCancelled
          ? 'Cancelado'
          : 'En confirmación';

  // Se limpia el carrito cuando MercadoPago regresó con éxito o la orden ya figura pagada.
  useEffect(() => {
    if ((status === 'exito' || isConfirmed) && !cartCleared.current) {
      cartCleared.current = true;
      clearCart();
    }
  }, [status, isConfirmed, clearCart]);

  // Escucha en tiempo real de la orden para reflejar al instante la confirmación del webhook.
  useEffect(() => {
    if (!orderId || !user) return undefined;
    const orderDocRef = doc(db, 'orders', orderId);
    const unsubscribe = onSnapshot(
      orderDocRef,
      (snap) => {
        if (snap.exists()) {
          setOrder(snap.data());
        }
      },
      (err) => {
        console.error('[CheckoutResult] No se pudo suscribir a la orden:', err);
      }
    );
    return () => unsubscribe();
  }, [orderId, user]);

  const isShippingDelivery =
    typeof order?.metodoEntrega === 'string' &&
    order.metodoEntrega.toLowerCase().includes('envío');
  const isPickupDelivery = Boolean(order?.metodoEntrega) && !isShippingDelivery;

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
                  : 'MercadoPago aprobó tu pago. Estamos terminando de confirmarlo en vivo; el estado cambiará automáticamente en unos segundos.'}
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
              {hasLoadedAmount && (
                <div className="flex items-center justify-between gap-2 border-t border-zinc-200/70 pt-2.5">
                  <span className="text-zinc-500">Total pagado:</span>
                  <strong className="font-mono text-base font-extrabold text-zinc-950">
                    ${amount.toFixed(2)} MXN
                  </strong>
                </div>
              )}
              {order?.metodoEntrega && (
                <div className="flex items-center justify-between gap-2 border-t border-zinc-200/70 pt-2.5">
                  <span className="text-zinc-500">Modalidad de entrega:</span>
                  <span className="inline-flex items-center gap-1.5 font-bold text-zinc-900 text-right">
                    {isShippingDelivery ? (
                      <TruckIcon className="size-4 text-primary shrink-0" />
                    ) : (
                      <StoreIcon className="size-4 text-primary shrink-0" />
                    )}
                    {order.metodoEntrega}
                  </span>
                </div>
              )}
            </div>

            {isPickupDelivery && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-1.5 text-xs text-emerald-950">
                <strong className="flex items-center gap-1.5 text-sm font-bold text-emerald-950">
                  <StoreIcon className="size-4 text-emerald-700 shrink-0" />
                  Punto y horario de retiro en sucursal
                </strong>
                <p className="m-0 leading-relaxed">
                  <strong>Dirección:</strong> {BUSINESS_INFO.pickupAddress}
                </p>
                <p className="m-0 leading-relaxed">
                  <strong>Horario:</strong> {BUSINESS_INFO.pickupHours}
                </p>
              </div>
            )}

            <div className="rounded-2xl border-l-4 border-l-primary border border-purple-200/80 bg-purple-50/40 p-4 space-y-2 text-xs text-zinc-700">
              <strong className="block text-sm font-bold text-zinc-950">
                Instrucciones de seguimiento y entrega:
              </strong>
              <p className="m-0 leading-relaxed">
                1. Conserva tu referencia de compra (
                <code className="font-mono font-bold text-primary">{prefId}</code>) y consulta el
                avance en tiempo real desde la sección <strong>Mis pedidos</strong>.
              </p>
              <p className="m-0 leading-relaxed">
                2. Si elegiste retiro en Chihuahua, presenta tu referencia en sucursal dentro del
                horario de atención; si elegiste envío nacional, prepararemos tu paquete a la
                dirección registrada.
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
                La transacción ha sido declinada por la entidad emisora del pago. Verifica tus
                fondos o intenta con un método alternativo.
              </p>
            </div>

            {hasLoadedAmount && (
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4 flex items-center justify-between text-sm">
                <span className="text-zinc-500">Monto intentado:</span>
                <strong className="font-mono font-extrabold text-zinc-950">
                  ${amount.toFixed(2)} MXN
                </strong>
              </div>
            )}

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
                La acreditación del importe está siendo verificada por MercadoPago. En cuanto se
                confirme, tu pedido cambiará automáticamente a pagado.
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
                <Badge variant={isConfirmed ? 'default' : 'secondary'} className="font-bold">
                  {orderStatusLabel}
                </Badge>
              </div>
              {hasLoadedAmount && (
                <div className="flex items-center justify-between gap-2 border-t border-zinc-200/70 pt-2.5">
                  <span className="text-zinc-500">Total estimado:</span>
                  <strong className="font-mono text-base font-extrabold text-zinc-950">
                    ${amount.toFixed(2)} MXN
                  </strong>
                </div>
              )}
            </div>

            {isPickupDelivery && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-1.5 text-xs text-emerald-950">
                <strong className="flex items-center gap-1.5 text-sm font-bold text-emerald-950">
                  <StoreIcon className="size-4 text-emerald-700 shrink-0" />
                  Punto y horario de retiro (una vez acreditado el pago)
                </strong>
                <p className="m-0 leading-relaxed">
                  <strong>Dirección:</strong> {BUSINESS_INFO.pickupAddress}
                </p>
                <p className="m-0 leading-relaxed">
                  <strong>Horario:</strong> {BUSINESS_INFO.pickupHours}
                </p>
              </div>
            )}
          </>
        )}

        <div className="pt-2 border-t border-zinc-100 flex flex-wrap items-center justify-center gap-3">
          {user && (
            <Button
              asChild
              className="rounded-xl bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold gap-2"
            >
              <Link to="/mis-pedidos" className="no-underline">
                <PackageCheckIcon className="size-4" />
                Ver mis pedidos
              </Link>
            </Button>
          )}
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
