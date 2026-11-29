import { resolveProductImage } from "../utils/resolveImage";
import { useEffect, useState } from 'react';
import { db } from '../services/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { toast } from 'sonner';
import { RefreshCwIcon, SearchIcon } from 'lucide-react';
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
import './AdminOrders.css';

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const fetchOrders = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'orders'));
        if (cancelled) return;
        const ordersList = querySnapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data()
        }));

        // Ordenamiento local descendente por fecha de creación (createdAt)
        ordersList.sort((a, b) => {
          const timeA = a.createdAt?.seconds || 0;
          const timeB = b.createdAt?.seconds || 0;
          return timeB - timeA;
        });

        setOrders(ordersList);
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

    fetchOrders();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleRefresh = () => {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  };

  // Formatear marcas de tiempo de Firestore a formato legible
  const formatOrderDate = (timestamp) => {
    if (!timestamp) return 'Fecha no registrada';
    const date = new Date(timestamp.seconds * 1000);
    return date.toLocaleString('es-MX', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Calcular métricas generales rápidas (el backend crea órdenes 'pendiente'; solo cuentan las pagadas)
  const paidOrders = orders.filter((order) => order.status === 'pagado');
  const totalRevenue = paidOrders.reduce((acc, order) => acc + (order.total || 0), 0);
  const ordersCount = orders.length;
  const paidOrdersCount = paidOrders.length;

  const filteredOrders = orders.filter((order) => {
    const currentStatus = order.status || 'pagado';
    const matchesStatus = statusFilter === 'todos' || currentStatus === statusFilter;
    const queryText = searchTerm.trim().toLowerCase();
    if (!queryText) return matchesStatus;
    const matchesId = order.id?.toLowerCase().includes(queryText);
    const matchesEmail = order.clientEmail?.toLowerCase().includes(queryText);
    const matchesPref = order.preferenceId?.toLowerCase().includes(queryText);
    return matchesStatus && (matchesId || matchesEmail || matchesPref);
  });

  return (
    <main className="admin-orders-container">
      {/* Encabezado del Panel */}
      <header className="admin-orders-header flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <span className="admin-orders-eyebrow">Panel de Administración</span>
          <h1 className="admin-orders-title">Pedidos Recibidos</h1>
          <p className="admin-orders-subtitle">
            Historial completo y desglose de transacciones completadas a través de la pasarela de pagos.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={loading}
          className="w-fit gap-2"
        >
          <RefreshCwIcon className={`size-4 ${loading ? 'animate-spin' : ''}`} />
          Actualizar
        </Button>
      </header>

      {/* Tarjetas de Métricas Rápidas */}
      {!loading && !error && ordersCount > 0 && (
        <section className="orders-metrics-grid">
          <div className="metric-card">
            <span className="metric-title">Total Recaudado</span>
            <span className="metric-value">${totalRevenue.toFixed(2)} MXN</span>
          </div>
          <div className="metric-card">
            <span className="metric-title">Órdenes Pagadas</span>
            <span className="metric-value">
              {paidOrdersCount} / {ordersCount}
            </span>
          </div>
          <div className="metric-card">
            <span className="metric-title">Método de Entrega</span>
            <span className="metric-value">Retiro en Tienda</span>
          </div>
        </section>
      )}

      {/* Filtros de búsqueda y estado */}
      {!loading && !error && ordersCount > 0 && (
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <SearchIcon className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="search"
              placeholder="Buscar por ID de orden, email o preferencia..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 bg-background"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-48 bg-background">
              <SelectValue placeholder="Filtrar por estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los estados</SelectItem>
              <SelectItem value="pagado">Pagados</SelectItem>
              <SelectItem value="pendiente">Pendientes</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Estados de Carga y Errores */}
      {loading && (
        <div className="orders-state-container">
          <div className="orders-spinner"></div>
          <p>Consultando base de datos Firestore...</p>
        </div>
      )}

      {error && (
        <div className="orders-state-container orders-error-box">
          <p>{error}</p>
        </div>
      )}

      {/* Mensaje de Sin Pedidos */}
      {!loading && !error && ordersCount === 0 && (
        <div className="orders-state-container orders-empty-box">
          <span className="empty-box-icon">📦</span>
          <h3>No hay pedidos registrados</h3>
          <p>Aún no se han completado transacciones ni registrado compras en Firestore.</p>
        </div>
      )}

      {/* Listado de Pedidos */}
      {!loading && !error && ordersCount > 0 && (
        <div className="orders-list-grid">
          {filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-8 text-center text-muted-foreground">
              No se encontraron pedidos con los filtros seleccionados.
            </div>
          ) : (
            filteredOrders.map((order) => {
              const orderStatus = order.status || 'pagado';
              const isPaid = orderStatus === 'pagado';
              return (
                <article key={order.id} className="order-item-card">
                  {/* Encabezado del Pedido */}
                  <div className="order-card-top">
                    <div className="order-identity">
                      <span className="order-id-label">ID Orden</span>
                      <code className="order-id-code">{order.id}</code>
                    </div>
                    <div className="order-meta-info">
                      <span className="order-date-text">{formatOrderDate(order.createdAt)}</span>
                      <Badge variant={isPaid ? 'default' : 'secondary'} className="uppercase">
                        {orderStatus}
                      </Badge>
                      {order.stockIssue && (
                        <Badge variant="destructive">Revisar stock</Badge>
                      )}
                      {order.paymentIssue && (
                        <Badge variant="destructive">Revisar monto</Badge>
                      )}
                    </div>
                  </div>

                  {/* Detalles y Preferencia */}
                  <div className="order-details-summary">
                    <div className="detail-item">
                      <span className="detail-label">Preferencia Pago:</span>
                      <code className="detail-value">{order.preferenceId || 'No registrada'}</code>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Método de Entrega:</span>
                      <span className="detail-value">
                        <Badge variant="outline">{order.metodoEntrega || 'Retiro en Tienda'}</Badge>
                      </span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Total Cobrado:</span>
                      <span className="detail-value total-price">
                        ${Number(order.total || 0).toFixed(2)} MXN
                      </span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Contacto (Email):</span>
                      <span className="detail-value text-bold">
                        {order.clientEmail || 'No registrado'}
                      </span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Teléfono:</span>
                      <span className="detail-value">{order.clientPhone || 'No registrado'}</span>
                    </div>
                  </div>

                  {/* Desglose de Productos con Table de shadcn/ui */}
                  <div className="order-products-table-wrapper">
                    <h4 className="products-table-title">Productos Comprados</h4>
                    {order.cart && order.cart.length > 0 ? (
                      <div className="rounded-xl border border-border bg-background overflow-hidden">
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
                                <TableRow key={item.cartItemId || `${item.productId || idx}_${idx}`}>
                                  <TableCell>
                                    <div className="flex items-start gap-3">
                                      {item.imageUrl && (
                                        <img
                                          src={resolveProductImage(item)}
                                          alt={item.name}
                                          className="product-row-thumb"
                                        />
                                      )}
                                      <div className="flex flex-col gap-1">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                          <span className="font-semibold text-foreground">
                                            {item.name}
                                          </span>
                                          {item.freeShipping && (
                                            <Badge
                                              variant="secondary"
                                              className="bg-emerald-500/15 text-emerald-800 border-emerald-300 text-[10px] px-1.5 py-0"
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
                                                  className="text-[11px] font-normal bg-muted/40"
                                                >
                                                  <span className="font-semibold text-foreground">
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
                                  <TableCell className="font-mono text-muted-foreground">
                                    ${Number(item.price || 0).toFixed(2)} MXN
                                  </TableCell>
                                  <TableCell className="text-center">
                                    <Badge variant="secondary">{item.quantity}</Badge>
                                  </TableCell>
                                  <TableCell className="text-right font-mono font-semibold">
                                    ${(Number(item.price || 0) * Number(item.quantity || 1)).toFixed(2)} MXN
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </div>
                    ) : (
                      <p className="no-products-msg">
                        No se desglosaron productos en este registro.
                      </p>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}
    </main>
  );
}

export default AdminOrders;
