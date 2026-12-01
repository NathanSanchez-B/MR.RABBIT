import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import {
  PackageIcon,
  TruckIcon,
  StoreIcon,
  MapPinIcon,
  ArrowRightIcon,
  LockIcon
} from 'lucide-react';
import { db } from '../services/firebase';
import { useAuth } from '../hooks/useAuth';
import { resolveProductImage } from '../utils/resolveImage';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const STATUS_META = {
  pendiente: {
    label: 'Pendiente de pago',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300'
  },
  pagado: {
    label: 'Pagado',
    badgeClass: 'bg-emerald-600 text-white border-emerald-600'
  },
  en_preparacion: {
    label: 'En preparación',
    badgeClass: 'bg-purple-100 text-[#8e22bb] border-purple-300'
  },
  enviado: {
    label: 'Enviado',
    badgeClass: 'bg-sky-100 text-sky-900 border-sky-300'
  },
  entregado: {
    label: 'Entregado',
    badgeClass: 'bg-zinc-900 text-white border-zinc-900'
  },
  cancelado: {
    label: 'Cancelado',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-300'
  }
};

function getOrderStatusMeta(status) {
  return (
    STATUS_META[status] || {
      label: status || 'Pendiente',
      badgeClass: 'bg-zinc-100 text-zinc-700 border-zinc-300'
    }
  );
}

function formatOrderTimestamp(timestamp) {
  if (!timestamp) return 'Reciente';
  const ms = timestamp.seconds ? timestamp.seconds * 1000 : Date.parse(timestamp);
  if (Number.isNaN(ms)) return 'Reciente';
  return new Date(ms).toLocaleString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function getOrderTimestampSeconds(timestamp) {
  if (!timestamp) return 0;
  if (typeof timestamp.seconds === 'number') return timestamp.seconds;
  const parsed = Date.parse(timestamp);
  return Number.isNaN(parsed) ? 0 : Math.floor(parsed / 1000);
}

function MyOrders() {
  const { user, loading: authLoading } = useAuth();
  const [ordersState, setOrdersState] = useState({ uid: null, items: [], error: null });

  const uid = user?.uid || null;

  useEffect(() => {
    if (!uid) return undefined;

    const userOrdersQuery = query(collection(db, 'orders'), where('userId', '==', uid));
    const unsubscribe = onSnapshot(
      userOrdersQuery,
      (snapshot) => {
        const list = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data()
        }));
        list.sort(
          (a, b) => getOrderTimestampSeconds(b.createdAt) - getOrderTimestampSeconds(a.createdAt)
        );
        setOrdersState({ uid, items: list, error: null });
      },
      (err) => {
        console.error('[MyOrders] Error al consultar pedidos del usuario:', err);
        setOrdersState({
          uid,
          items: [],
          error: 'No se pudieron cargar tus pedidos en este momento.'
        });
      }
    );

    return () => unsubscribe();
  }, [uid]);

  if (authLoading) {
    return (
      <main className="min-h-[65vh] w-full flex flex-col items-center justify-center gap-3 px-4 py-16">
        <div className="size-8 rounded-full border-2 border-[#8e22bb]/20 border-t-[#8e22bb] animate-spin" />
        <p className="text-sm font-medium text-zinc-600 m-0">Cargando tu sesión...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-[65vh] flex items-center justify-center px-4 py-16 pb-24">
        <div className="w-full max-w-md rounded-[28px] border border-zinc-200 bg-white p-8 text-center space-y-4">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#faf7fc] text-[#8e22bb]">
            <LockIcon className="size-7" />
          </div>
          <h1 className="text-2xl font-black text-[#1e082b] m-0">Mis Pedidos</h1>
          <p className="text-sm text-zinc-600 m-0 leading-relaxed">
            Inicia sesión para consultar el historial, referencia y estado de entrega de tus
            compras en MR. RABBIT.
          </p>
          <div className="pt-2 flex justify-center">
            <Button
              asChild
              className="rounded-full bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold px-7"
            >
              <Link to="/login?redirect=mis-pedidos" className="no-underline">
                Iniciar sesión
              </Link>
            </Button>
          </div>
        </div>
      </main>
    );
  }

  const isLoadingOrders = ordersState.uid !== uid;
  const orders = ordersState.uid === uid ? ordersState.items : [];
  const error = ordersState.uid === uid ? ordersState.error : null;

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pt-8 pb-24 sm:px-6 lg:px-8 space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 pb-5">
        <div>
          <span className="block text-[11px] font-black uppercase tracking-[0.14em] text-[#8e22bb] mb-1">
            Mi Cuenta · {user.email}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#1e082b] m-0">
            Mis Pedidos
          </h1>
          <p className="text-xs sm:text-sm text-zinc-600 mt-1 m-0">
            Consulta en tiempo real la confirmación de pago y el estado de preparación o envío.
          </p>
        </div>

        <Button asChild variant="outline" size="sm" className="rounded-full w-fit font-bold gap-1.5">
          <Link to="/catalogo" className="no-underline">
            Ir al catálogo
            <ArrowRightIcon className="size-4" />
          </Link>
        </Button>
      </header>

      {isLoadingOrders && (
        <div className="rounded-[24px] border border-zinc-200 bg-white py-16 px-4 text-center flex flex-col items-center gap-3">
          <div className="size-8 rounded-full border-2 border-[#8e22bb]/20 border-t-[#8e22bb] animate-spin" />
          <p className="text-sm font-medium text-zinc-600 m-0">Consultando tus pedidos...</p>
        </div>
      )}

      {!isLoadingOrders && error && (
        <div className="rounded-[24px] border border-rose-200 bg-rose-50 p-6 text-center text-sm font-semibold text-rose-900">
          {error}
        </div>
      )}

      {!isLoadingOrders && !error && orders.length === 0 && (
        <div className="rounded-[28px] border border-zinc-200 bg-white py-14 px-6 text-center space-y-4">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-[#faf7fc] text-[#8e22bb]">
            <PackageIcon className="size-8" />
          </div>
          <h2 className="text-xl font-black text-[#1e082b] m-0">Aún no tienes pedidos</h2>
          <p className="text-sm text-zinc-500 max-w-md mx-auto m-0">
            Cuando realices tu primera compra de Conejina, henos selectos o paquetes configurables,
            aparecerá aquí con su estado actualizado.
          </p>
          <Button
            asChild
            className="rounded-full bg-[#8e22bb] hover:bg-[#771b9e] text-white font-bold px-6"
          >
            <Link to="/catalogo" className="no-underline">
              Explorar productos
            </Link>
          </Button>
        </div>
      )}

      {!isLoadingOrders && !error && orders.length > 0 && (
        <div className="space-y-5">
          {orders.map((order) => {
            const meta = getOrderStatusMeta(order.status);
            const isShipping =
              typeof order.metodoEntrega === 'string' &&
              order.metodoEntrega.toLowerCase().includes('envío');
            const addr =
              order.shippingAddress && typeof order.shippingAddress === 'object'
                ? order.shippingAddress
                : null;

            return (
              <article
                key={order.id}
                className="rounded-[24px] border border-zinc-200 bg-white p-4 sm:p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-zinc-100">
                  <div className="space-y-0.5">
                    <span className="block text-[10px] font-extrabold uppercase tracking-wider text-zinc-400">
                      Referencia de orden
                    </span>
                    <code className="block text-sm font-black text-[#8e22bb] break-all">
                      {order.id}
                    </code>
                    <span className="block text-xs text-zinc-500">
                      {formatOrderTimestamp(order.createdAt)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant="outline"
                      className={`rounded-full uppercase text-[11px] font-bold px-3 py-1 ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </Badge>
                    <span className="text-lg font-black font-mono text-[#1e082b]">
                      ${Number(order.total || 0).toFixed(2)} MXN
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl border border-zinc-200/80 bg-zinc-50 p-3.5 text-xs">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
                      Modalidad de entrega
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-bold text-zinc-900">
                      {isShipping ? (
                        <TruckIcon className="size-3.5 text-[#8e22bb] shrink-0" />
                      ) : (
                        <StoreIcon className="size-3.5 text-[#8e22bb] shrink-0" />
                      )}
                      {order.metodoEntrega || 'Retiro en sucursal'}
                    </span>
                    {Number(order.shippingCost) > 0 && (
                      <span className="block text-zinc-500">
                        Costo de envío incluido: ${Number(order.shippingCost).toFixed(2)} MXN
                      </span>
                    )}
                  </div>

                  {addr ? (
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
                        Dirección de envío
                      </span>
                      <p className="m-0 text-zinc-700 leading-relaxed flex items-start gap-1.5">
                        <MapPinIcon className="size-3.5 text-[#8e22bb] shrink-0 mt-0.5" />
                        <span>
                          <strong>{addr.recipientName}</strong> · {addr.street}, Col.{' '}
                          {addr.neighborhood}, C.P. {addr.postalCode}, {addr.city}, {addr.state}
                        </span>
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
                        Contacto registrado
                      </span>
                      <span className="block font-semibold text-zinc-800">
                        {order.clientName ? `${order.clientName} · ` : ''}
                        {order.clientPhone || user.email}
                      </span>
                    </div>
                  )}
                </div>

                {Array.isArray(order.cart) && order.cart.length > 0 && (
                  <div className="space-y-2.5">
                    <span className="block text-[11px] font-black uppercase tracking-wider text-[#1e082b]">
                      Artículos ({order.cart.length})
                    </span>
                    <div className="divide-y divide-zinc-100 rounded-2xl border border-zinc-200/80 bg-white px-3.5">
                      {order.cart.map((item, idx) => {
                        const hasOpts =
                          item.selectedOptions &&
                          typeof item.selectedOptions === 'object' &&
                          Object.keys(item.selectedOptions).length > 0;
                        const qty = Number(item.quantity || 1);
                        const price = Number(item.price || 0);

                        return (
                          <div
                            key={item.cartItemId || `${item.productId || idx}_${idx}`}
                            className="py-3 flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="size-12 shrink-0 overflow-hidden rounded-xl border border-zinc-100 bg-white p-1">
                                <img
                                  src={resolveProductImage(item)}
                                  alt={item.name}
                                  loading="lazy"
                                  className="h-full w-full object-contain"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs sm:text-sm font-extrabold text-[#1e082b] m-0 break-words">
                                  {item.name}
                                </p>
                                <span className="text-xs text-zinc-500">
                                  Cantidad: <strong>{qty}</strong> · ${price.toFixed(2)} MXN c/u
                                </span>
                                {hasOpts && (
                                  <div className="flex flex-wrap gap-1 pt-1">
                                    {Object.entries(item.selectedOptions).map(([k, v]) => (
                                      <Badge
                                        key={k}
                                        variant="outline"
                                        className="text-[10px] font-normal bg-[#faf7fc] border-purple-200"
                                      >
                                        <strong className="text-[#1e082b]">{k}:</strong> {v}
                                      </Badge>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>

                            <span className="font-mono text-xs sm:text-sm font-black text-[#1e082b] whitespace-nowrap">
                              ${(price * qty).toFixed(2)} MXN
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}

export default MyOrders;
