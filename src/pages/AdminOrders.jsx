import { useEffect, useState } from 'react';
import { db } from '../services/firebase';
import { collection, getDocs } from 'firebase/firestore';
import './AdminOrders.css';

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const querySnapshot = await getDocs(collection(db, 'orders'));
        const ordersList = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        // Ordenamiento local descendente por fecha de creación (createdAt)
        ordersList.sort((a, b) => {
          const timeA = a.createdAt?.seconds || 0;
          const timeB = b.createdAt?.seconds || 0;
          return timeB - timeA;
        });

        setOrders(ordersList);
      } catch (err) {
        console.error('[AdminOrders] Error al consultar pedidos de Firestore:', err);
        setError('No se pudieron cargar los pedidos de la base de datos.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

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
  const paidOrders = orders.filter(order => order.status === 'pagado');
  const totalRevenue = paidOrders.reduce((acc, order) => acc + (order.total || 0), 0);
  const ordersCount = orders.length;
  const paidOrdersCount = paidOrders.length;

  return (
    <main className="admin-orders-container">
      {/* Encabezado del Panel */}
      <header className="admin-orders-header">
        <span className="admin-orders-eyebrow">Panel de Administración</span>
        <h1 className="admin-orders-title">Pedidos Recibidos</h1>
        <p className="admin-orders-subtitle">
          Historial completo y desglose de transacciones completadas a través de la pasarela de pagos.
        </p>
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
            <span className="metric-value">{paidOrdersCount} / {ordersCount}</span>
          </div>
          <div className="metric-card">
            <span className="metric-title">Método de Entrega</span>
            <span className="metric-value">Retiro en Tienda</span>
          </div>
        </section>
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
          <p>❌ {error}</p>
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
          {orders.map((order) => (
            <article key={order.id} className="order-item-card">
              {/* Encabezado del Pedido */}
              <div className="order-card-top">
                <div className="order-identity">
                  <span className="order-id-label">ID Orden</span>
                  <code className="order-id-code">{order.id}</code>
                </div>
                <div className="order-meta-info">
                  <span className="order-date-text">{formatOrderDate(order.createdAt)}</span>
                  <span className={`order-status-pill ${order.status || 'pagado'}`}>
                    {order.status || 'pagado'}
                  </span>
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
                  <span className="detail-value text-bold">{order.metodoEntrega || 'Retiro en Tienda'}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Total Cobrado:</span>
                  <span className="detail-value total-price">${(order.total || 0).toFixed(2)} MXN</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Contacto (Email):</span>
                  <span className="detail-value text-bold">{order.clientEmail || 'No registrado'}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Teléfono:</span>
                  <span className="detail-value">{order.clientPhone || 'No registrado'}</span>
                </div>
              </div>

              {/* Desglose de Productos */}
              <div className="order-products-table-wrapper">
                <h4 className="products-table-title">Productos Comprados</h4>
                <div className="products-list">
                  {order.cart && order.cart.length > 0 ? (
                    order.cart.map((item, idx) => (
                      <div key={item.productId || idx} className="product-row-item">
                        <div className="product-row-left">
                          {item.imageUrl && (
                            <img src={item.imageUrl} alt={item.name} className="product-row-thumb" />
                          )}
                          <div className="product-row-info">
                            <span className="product-row-name">{item.name}</span>
                            <span className="product-row-price">Precio unitario: ${(item.price || 0).toFixed(2)} MXN</span>
                          </div>
                        </div>
                        <div className="product-row-right">
                          <span className="product-row-qty">Cant: <strong>{item.quantity}</strong></span>
                          <span className="product-row-subtotal">${((item.price || 0) * (item.quantity || 1)).toFixed(2)} MXN</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="no-products-msg">No se desglosaron productos en este registro.</p>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default AdminOrders;
