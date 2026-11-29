import { useEffect, useRef, useState } from 'react';
import { useSearchParams, Link, useLocation } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { db } from '../services/firebase';
import './CheckoutResult.css';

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
    : !order ? 'Consultando...' : isConfirmed ? 'Pagado (confirmado)' : 'En confirmación';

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
    <main className="result-container">
      <div className={`result-card ${status}`}>
        {status === 'exito' && (
          <>
            <svg className="result-svg success-icon" viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
            <h2>Pago aprobado</h2>
            <p className="result-message">
              {isConfirmed
                ? 'El pago fue confirmado por MercadoPago y tu pedido está registrado en el sistema.'
                : 'MercadoPago aprobó tu pago. Estamos terminando de confirmarlo; tu pedido aparecerá como pagado en unos momentos.'}
            </p>
            <div className="receipt-details">
              <div className="receipt-row">
                <span>Referencia:</span>
                <code>{prefId}</code>
              </div>
              <div className="receipt-row">
                <span>Estado del pedido:</span>
                <strong>{orderStatusLabel}</strong>
              </div>
              <div className="receipt-row">
                <span>Total pagado:</span>
                <strong>${parseFloat(amount).toFixed(2)} MXN</strong>
              </div>
              <div className="receipt-row">
                <span>Entrega:</span>
                <span style={{ fontWeight: '600', color: 'var(--text-h)' }}>Retiro en Tienda</span>
              </div>
            </div>
            
            <div className="collect-instructions" style={{ textAlign: 'left', borderLeft: '2px solid var(--accent)', paddingLeft: '16px', margin: '10px 0', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '8px', width: '100%', boxSizing: 'border-box' }}>
              <strong style={{ color: 'var(--text-h)' }}>Instrucciones de recogida:</strong>
              <p style={{ margin: 0, color: 'var(--text)', lineHeight: '1.5' }}>
                1. Acude a nuestra sucursal física en el horario de atención establecido.
              </p>
              <p style={{ margin: 0, color: 'var(--text)', lineHeight: '1.5' }}>
                2. Presenta la referencia digital de tu compra (<code>{prefId}</code>) o este comprobante desde tu móvil.
              </p>
              <p style={{ margin: 0, color: 'var(--text)', lineHeight: '1.5' }}>
                3. Nuestro personal validará la referencia y te entregará tus productos empacados y listos.
              </p>
            </div>
          </>
        )}

        {status === 'fallo' && (
          <>
            <svg className="result-svg error-icon" viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
            <h2>Pago rechazado</h2>
            <p className="result-message">
              La transacción ha sido declinada por la entidad emisora del pago.
            </p>
            <p className="suggested-action">
              Por favor, verifica tus fondos o utiliza un método alternativo de pago.
            </p>
            <div className="receipt-details">
              <div className="receipt-row">
                <span>Monto intentado:</span>
                <strong>${parseFloat(amount).toFixed(2)} MXN</strong>
              </div>
            </div>
            <Link to="/carrito" className="btn-retry">Reintentar desde carrito</Link>
          </>
        )}

        {status === 'pendiente' && (
          <>
            <svg className="result-svg pending-icon" viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="6 6">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
            <h2>Pago pendiente</h2>
            <p className="result-message">
              La acreditación del importe está siendo verificada por MercadoPago.
            </p>
            <div className="receipt-details">
              <div className="receipt-row">
                <span>Referencia:</span>
                <code>{prefId}</code>
              </div>
              <div className="receipt-row">
                <span>Estado del pedido:</span>
                <strong>{orderStatusLabel}</strong>
              </div>
              <div className="receipt-row">
                <span>Total estimado:</span>
                <strong>${parseFloat(amount).toFixed(2)} MXN</strong>
              </div>
            </div>
          </>
        )}

        <div className="result-footer">
          <Link to="/catalogo" className="btn-back-home">Volver al catálogo</Link>
        </div>
      </div>
    </main>
  );
}

export default CheckoutResult;
