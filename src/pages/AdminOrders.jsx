import { resolveProductImage } from '../utils/resolveImage';
import { useEffect, useState } from 'react';
import { db } from '../services/firebase';
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  query,
  orderBy,
  limit,
  startAfter
} from 'firebase/firestore';
import { toast } from 'sonner';
import {
  RefreshCwIcon,
  SearchIcon,
  PackageIcon,
  MailIcon,
  PhoneIcon,
  TruckIcon,
  ChevronDownIcon,
  Loader2Icon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';

const ORDER_STATUS_OPTIONS = [
  { value: 'pendiente', label: 'Pendiente', badgeClass: 'bg-amber-100 text-amber-900 border-amber-300' },
  { value: 'pagado', label: 'Pagado', badgeClass: 'bg-emerald-600 text-white border-emerald-600' },
  { value: 'en_preparacion', label: 'En preparación', badgeClass: 'bg-purple-100 text-[#8e22bb] border-purple-300' },
  { value: 'enviado', label: 'Enviado', badgeClass: 'bg-sky-100 text-sky-900 border-sky-300' },
  { value: 'entregado', label: 'Entregado', badgeClass: 'bg-zinc-900 text-white border-zinc-900' },
  { value: 'cancelado', label: 'Cancelado', badgeClass: 'bg-rose-100 text-rose-800 border-rose-300' }
];

function getStatusMeta(status) {
  return (
    ORDER_STATUS_OPTIONS.find((opt) => opt.value === status) || {
      value: status || 'pendiente',
      label: status || 'Pendiente',
      badgeClass: 'bg-zinc-100 text-zinc-700 border-zinc-300'
    }
  );
}

const PAGE_SIZE = 50;

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [lastVisibleDoc, setLastVisibleDoc] = useState(null);
  const [hasMoreOrders, setHasMoreOrders] = useState(false);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const fetchInitialOrders = async () => {
      try {
        const ordersQuery = query(
          collection(db, 'orders'),
          orderBy('createdAt', 'desc'),
          limit(PAGE_SIZE)
        );
        const querySnapshot = await getDocs(ordersQuery);
        if (cancelled) return;

        const ordersList = querySnapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data()
        }));

        const lastDoc =
          querySnapshot.docs.length > 0
            ? querySnapshot.docs[querySnapshot.docs.length - 1]
            : null;

        setOrders(ordersList);
        setLastVisibleDoc(lastDoc);
        setHasMoreOrders(querySnapshot.docs.length === PAGE_SIZE);
      } catch (err) {
        if (cancelled) return;
        console.error('[AdminOrders] Error al consultar pedidos de Firestore:', err);
        const msg = 'No se pudieron cargar los pedidos de la base de datos.';
        setError(msg);
        toast.error(msg);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchInitialOrders();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleLoadMoreOrders = async () => {
    if (!lastVisibleDoc || loadingMore || !hasMoreOrders) return;
    setLoadingMore(true);
    try {
      const nextQuery = query(
        collection(db, 'orders'),
        orderBy('createdAt', 'desc'),
        startAfter(lastVisibleDoc),
        limit(PAGE_SIZE)
      );
      const querySnapshot = await getDocs(nextQuery);
      const nextBatch = querySnapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data()
      }));

      setOrders((prev) => {
        const existingIds = new Set(prev.map((o) => o.id));
        const uniqueNew = nextBatch.filter((o) => !existingIds.has(o.id));
        return [...prev, ...uniqueNew];
      });

      const nextLastDoc =
        querySnapshot.docs.length > 0
          ? querySnapshot.docs[querySnapshot.docs.length - 1]
          : null;
      setLastVisibleDoc(nextLastDoc);
      setHasMoreOrders(querySnapshot.docs.length === PAGE_SIZE);
    } catch (err) {
      console.error('[AdminOrders] Error al cargar más pedidos:', err);
      toast.error('No se pudieron cargar más pedidos.');
    } finally {
      setLoadingMore(false);
    }
  };

  const handleRefresh = () => {
    setLoading(true);
    setError(null);
    setLastVisibleDoc(null);
    setHasMoreOrders(false);
    setReloadKey((k) => k + 1);
  };

  const handleChangeOrderStatus = async (orderId, nextStatus) => {
    setUpdatingOrderId(orderId);
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: nextStatus,
        updatedAt: new Date().toISOString()
      });
      setOrders((prev) =>
        prev.map((order) => (order.id === orderId ? { ...order, status: nextStatus } : order))
      );
      toast.success(`Pedido actualizado a "${getStatusMeta(nextStatus).label}".`);
    } catch (err) {
      console.error('[AdminOrders] Error al cambiar estado del pedido:', err);
      toast.error(
        'No se pudo actualizar el estado. Verifica que las reglas actualizadas de Firestore estén desplegadas.'
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const formatOrderDate = (timestamp) => {
    if (!timestamp) return 'Fecha no registrada';
    const ms = timestamp.seconds ? timestamp.seconds * 1000 : Date.parse(timestamp);
    if (isNaN(ms)) return 'Fecha no registrada';
    return new Date(ms).toLocaleString('es-MX', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Métricas rápidas (cuentan las órdenes cobradas/avanzadas)
  const paidStatuses = new Set(['pagado', 'en_preparacion', 'enviado', 'entregado']);
  const paidOrders = orders.filter((order) => paidStatuses.has(order.status));
  const totalRevenue = paidOrders.reduce((acc, order) => acc + (Number(order.total) || 0), 0);
  const ordersCount = orders.length;
  const paidOrdersCount = paidOrders.length;

  const filteredOrders = orders.filter((order) => {
    const currentStatus = order.status || 'pendiente';
    const matchesStatus = statusFilter === 'todos' || currentStatus === statusFilter;
    const queryText = searchTerm.trim().toLowerCase();
    if (!queryText) return matchesStatus;
    const matchesId = order.id?.toLowerCase().includes(queryText);
    const matchesEmail = order.clientEmail?.toLowerCase().includes(queryText);
    const matchesPref = order.preferenceId?.toLowerCase().includes(queryText);
    return matchesStatus && (matchesId || matchesEmail || matchesPref);
  });

  return (
    <main className="min-h-screen w-full bg-zinc-50 text-zinc-900 pb-20">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8 space-y-6">
        {/* Encabezado del Panel */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="block text-[11px] font-black uppercase tracking-[0.14em] text-[#8e22bb] mb-1">
              Panel de Administración
            </span>
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#1e082b] m-0">
              Pedidos Recibidos
            </h1>
            <p className="text-xs sm:text-sm text-zinc-600 mt-1 m-0 max-w-2xl">
              Seguimiento de compras, detalle de paquetes configurados y control de estados de
              entrega.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={loading}
            className="min-h-[40px] w-fit rounded-full bg-white gap-2 font-bold"
          >
            <RefreshCwIcon className={`size-4 ${loading ? 'animate-spin' : ''}`} />
            Actualizar
          </Button>
        </header>

        {/* Tarjetas de Métricas Rápidas */}
        {!loading && !error && ordersCount > 0 && (
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-5">
            <div className="rounded-[24px] border border-zinc-200 bg-white p-5">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                Total Recaudado
              </span>
              <span className="text-2xl font-black font-mono text-[#1e082b]">
                ${totalRevenue.toFixed(2)} MXN
              </span>
            </div>
            <div className="rounded-[24px] border border-zinc-200 bg-white p-5">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                Órdenes Confirmadas
              </span>
              <span className="text-2xl font-black text-[#1e082b]">
                {paidOrdersCount} / {ordersCount}
              </span>
            </div>
            <div className="rounded-[24px] border border-zinc-200 bg-white p-5">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-1">
                Modalidad Principal
              </span>
              <span className="text-xl font-black text-[#1e082b]">Retiro / Envío</span>
            </div>
          </section>
        )}

        {/* Filtros de búsqueda y estado */}
        {!loading && !error && ordersCount > 0 && (
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <SearchIcon className="size-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="search"
                placeholder="Buscar por ID de orden, email o preferencia..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-11 rounded-full bg-white border-zinc-200"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-52 h-11 rounded-full bg-white border-zinc-200">
                <SelectValue placeholder="Filtrar por estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los estados</SelectItem>
                {ORDER_STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Estados de Carga y Errores */}
        {loading && (
          <div className="rounded-[24px] border border-zinc-200 bg-white py-16 px-4 text-center flex flex-col items-center gap-3">
            <div className="size-8 rounded-full border-2 border-[#8e22bb]/20 border-t-[#8e22bb] animate-spin" />
            <p className="text-sm font-medium text-zinc-600 m-0">
              Consultando pedidos en Firestore...
            </p>
          </div>
        )}

        {error && (
          <div className="rounded-[24px] border border-rose-200 bg-rose-50 p-6 text-center text-sm font-semibold text-rose-800">
            {error}
          </div>
        )}

        {/* Mensaje de Sin Pedidos */}
        {!loading && !error && ordersCount === 0 && (
          <div className="rounded-[24px] border border-zinc-200 bg-white py-14 px-6 text-center space-y-3">
            <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#faf7fc] text-[#8e22bb]">
              <PackageIcon className="size-7" />
            </div>
            <h3 className="text-lg font-extrabold text-[#1e082b] m-0">
              No hay pedidos registrados
            </h3>
            <p className="text-xs sm:text-sm text-zinc-500 m-0">
              Aún no se han registrado compras en Firestore.
            </p>
          </div>
        )}

        {/* Listado de Pedidos */}
        {!loading && !error && ordersCount > 0 && (
          <div className="space-y-5">
            {filteredOrders.length === 0 ? (
              <div className="rounded-[24px] border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500">
                No se encontraron pedidos con los filtros seleccionados.
              </div>
            ) : (
              filteredOrders.map((order) => {
                const orderStatus = order.status || 'pendiente';
                const statusMeta = getStatusMeta(orderStatus);
                const isUpdating = updatingOrderId === order.id;

                return (
                  <article
                    key={order.id}
                    className="rounded-[24px] border border-zinc-200 bg-white p-4 sm:p-6 space-y-5"
                  >
                    {/* Encabezado del Pedido + selector táctil de estado */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-100">
                      <div className="space-y-1 min-w-0">
                        <span className="block text-[10px] font-extrabold uppercase tracking-wider text-zinc-400">
                          ID Orden
                        </span>
                        <code className="block text-sm font-black text-[#8e22bb] break-all">
                          {order.id}
                        </code>
                        <span className="block text-xs text-zinc-500">
                          {formatOrderDate(order.createdAt)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant="outline"
                          className={`rounded-full uppercase text-[11px] font-bold px-3 py-1 ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </Badge>
                        {order.stockIssue && (
                          <Badge variant="destructive" className="rounded-full text-[11px]">
                            Revisar stock
                          </Badge>
                        )}
                        {order.paymentIssue && (
                          <Badge variant="destructive" className="rounded-full text-[11px]">
                            Revisar monto
                          </Badge>
                        )}

                        <div className="w-full sm:w-48 pt-1 sm:pt-0">
                          <Select
                            value={orderStatus}
                            disabled={isUpdating}
                            onValueChange={(val) => handleChangeOrderStatus(order.id, val)}
                          >
                            <SelectTrigger
                              aria-label={`Cambiar estado del pedido ${order.id}`}
                              className="w-full min-h-[40px] rounded-xl bg-zinc-50 border-zinc-200 text-xs font-bold"
                            >
                              <SelectValue placeholder="Cambiar estado" />
                            </SelectTrigger>
                            <SelectContent>
                              {ORDER_STATUS_OPTIONS.map((opt) => (
                                <SelectItem key={opt.value} value={opt.value}>
                                  {opt.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>

                    {/* Resumen de Cliente, Entrega y Total */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 rounded-2xl border border-zinc-200/80 bg-zinc-50 p-3.5 sm:p-4 text-xs">
                      <div className="space-y-0.5 min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
                          Total Cobrado
                        </span>
                        <span className="text-base font-black font-mono text-[#1e082b]">
                          ${Number(order.total || 0).toFixed(2)} MXN
                        </span>
                      </div>

                      <div className="space-y-0.5 min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
                          Entrega
                        </span>
                        <span className="inline-flex items-center gap-1 font-bold text-zinc-800">
                          <TruckIcon className="size-3.5 text-[#8e22bb] shrink-0" />
                          {order.metodoEntrega || 'Retiro en Tienda'}
                        </span>
                      </div>

                      <div className="space-y-0.5 min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
                          Contacto (Email)
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-zinc-900 break-all">
                          <MailIcon className="size-3.5 text-zinc-400 shrink-0" />
                          {order.clientEmail || 'No registrado'}
                        </span>
                      </div>

                      <div className="space-y-0.5 min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
                          Teléfono
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-zinc-800">
                          <PhoneIcon className="size-3.5 text-zinc-400 shrink-0" />
                          {order.clientPhone || 'No registrado'}
                        </span>
                      </div>

                      <div className="space-y-0.5 min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">
                          Preferencia Pago
                        </span>
                        <code className="text-[11px] text-zinc-700 break-all">
                          {order.preferenceId || 'No registrada'}
                        </code>
                      </div>
                    </div>

                    {/* Desglose de Productos */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-black uppercase tracking-wider text-[#1e082b] m-0">
                        Productos Comprados ({order.cart?.length || 0})
                      </h4>

                      {order.cart && order.cart.length > 0 ? (
                        <>
                          {/* VISTA MÓVIL (< md): Tarjetas apiladas de artículos del pedido */}
                          <div className="md:hidden space-y-2.5">
                            {order.cart.map((item, idx) => {
                              const hasOptions =
                                item.selectedOptions &&
                                typeof item.selectedOptions === 'object' &&
                                Object.keys(item.selectedOptions).length > 0;
                              const unitPrice = Number(item.price || 0);
                              const qty = Number(item.quantity || 1);

                              return (
                                <div
                                  key={item.cartItemId || `${item.productId || idx}_${idx}`}
                                  className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-3 space-y-2"
                                >
                                  <div className="flex items-start gap-3">
                                    <div className="size-12 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-white p-1">
                                      <img
                                        src={resolveProductImage(item)}
                                        alt={item.name}
                                        className="h-full w-full object-contain"
                                      />
                                    </div>
                                    <div className="min-w-0 flex-1 space-y-1">
                                      <p className="text-xs font-extrabold text-[#1e082b] leading-snug m-0 break-words">
                                        {item.name}
                                      </p>
                                      {item.freeShipping && (
                                        <Badge
                                          variant="secondary"
                                          className="rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] px-2 py-0"
                                        >
                                          Envío Gratis
                                        </Badge>
                                      )}
                                      {hasOptions && (
                                        <div className="flex flex-wrap gap-1 pt-0.5">
                                          {Object.entries(item.selectedOptions).map(
                                            ([optLabel, optValue]) => (
                                              <Badge
                                                key={optLabel}
                                                variant="outline"
                                                className="text-[10px] font-normal bg-white whitespace-normal text-left"
                                              >
                                                <span className="font-bold text-[#1e082b]">
                                                  {optLabel}:
                                                </span>{' '}
                                                {optValue}
                                              </Badge>
                                            )
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-200/70 text-xs">
                                    <span className="text-zinc-600">
                                      ${unitPrice.toFixed(2)} &times;{' '}
                                      <strong className="text-[#1e082b]">{qty}</strong>
                                    </span>
                                    <span className="font-mono font-black text-[#1e082b]">
                                      ${(unitPrice * qty).toFixed(2)} MXN
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* VISTA DESKTOP (>= md): Tabla completa */}
                          <div className="hidden md:block rounded-2xl border border-zinc-200 bg-white overflow-hidden">
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Producto</TableHead>
                                  <TableHead>Precio Unitario</TableHead>
                                  <TableHead className="text-center">Cantidad</TableHead>
                                  <TableHead className="text-right">Subtotal</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {order.cart.map((item, idx) => {
                                  const hasOptions =
                                    item.selectedOptions &&
                                    typeof item.selectedOptions === 'object' &&
                                    Object.keys(item.selectedOptions).length > 0;
                                  return (
                                    <TableRow
                                      key={item.cartItemId || `${item.productId || idx}_${idx}`}
                                    >
                                      <TableCell>
                                        <div className="flex items-start gap-3">
                                          <div className="size-11 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-white p-1">
                                            <img
                                              src={resolveProductImage(item)}
                                              alt={item.name}
                                              className="h-full w-full object-contain"
                                            />
                                          </div>
                                          <div className="flex flex-col gap-1">
                                            <div className="flex flex-wrap items-center gap-1.5">
                                              <span className="font-bold text-[#1e082b]">
                                                {item.name}
                                              </span>
                                              {item.freeShipping && (
                                                <Badge
                                                  variant="secondary"
                                                  className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] px-1.5 py-0"
                                                >
                                                  Envío Gratis
                                                </Badge>
                                              )}
                                            </div>
                                            {hasOptions && (
                                              <div className="flex flex-wrap gap-1.5 mt-0.5">
                                                {Object.entries(item.selectedOptions).map(
                                                  ([optLabel, optValue]) => (
                                                    <Badge
                                                      key={optLabel}
                                                      variant="outline"
                                                      className="text-[11px] font-normal bg-zinc-50"
                                                    >
                                                      <span className="font-semibold text-[#1e082b]">
                                                        {optLabel}:
                                                      </span>{' '}
                                                      {optValue}
                                                    </Badge>
                                                  )
                                                )}
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      </TableCell>
                                      <TableCell className="font-mono text-zinc-600">
                                        ${Number(item.price || 0).toFixed(2)} MXN
                                      </TableCell>
                                      <TableCell className="text-center">
                                        <Badge variant="secondary">{item.quantity}</Badge>
                                      </TableCell>
                                      <TableCell className="text-right font-mono font-bold text-[#1e082b]">
                                        $
                                        {(
                                          Number(item.price || 0) * Number(item.quantity || 1)
                                        ).toFixed(2)}{' '}
                                        MXN
                                      </TableCell>
                                    </TableRow>
                                  );
                                })}
                              </TableBody>
                            </Table>
                          </div>
                        </>
                      ) : (
                        <p className="text-xs text-zinc-500 italic m-0">
                          No se desglosaron productos en este registro.
                        </p>
                      )}
                    </div>
                  </article>
                );
              })
            )}

            {hasMoreOrders && (
              <div className="pt-2 flex justify-center">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  disabled={loadingMore}
                  onClick={handleLoadMoreOrders}
                  className="rounded-full bg-white border-purple-200 text-[#8e22bb] hover:bg-purple-50 font-bold gap-2 px-7"
                >
                  {loadingMore ? (
                    <>
                      <Loader2Icon className="size-4 animate-spin" />
                      Cargando más pedidos...
                    </>
                  ) : (
                    <>
                      <ChevronDownIcon className="size-4" />
                      Cargar más pedidos
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

export default AdminOrders;
