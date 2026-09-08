import { useEffect, useRef } from 'react';
import { useSearchParams, Link, useLocation } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { db, auth } from '../services/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import './CheckoutResult.css';

function CheckoutResult() {
  const { cartItems, clearCart, cartTotal } = useCart();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const hasSavedOrder = useRef(false);

  const path = location.pathname;
  let status = 'pendiente';
  if (path.includes('exito')) status = 'exito';
  if (path.includes('fallo')) status = 'fallo';

  // Obtener preference_id de MercadoPago o prefId
  const prefId = searchParams.get('preference_id') || searchParams.get('prefId') || 'pref_mp_default123';
  const amount = searchParams.get('amount') || '0.00';

  useEffect(() => {
    const saveOrderToFirestore = async () => {
      // Guardar si el pago fue aprobado, está pendiente (típico en pruebas/sandbox de MercadoPago) y hay productos en el carrito.
      const shouldSave = (status === 'exito' || status === 'pendiente') && cartItems.length > 0 && !hasSavedOrder.current;

      if (shouldSave) {
        hasSavedOrder.current = true;
        try {
          // Evaluar si amount es un número válido (incluyendo 0 de prueba)
          const rawAmount = searchParams.get('amount');
          const totalAmount = (rawAmount !== null && !isNaN(parseFloat(rawAmount)))
            ? parseFloat(rawAmount)
            : (cartTotal || 0);

          const orderData = {
            preferenceId: prefId,
            total: Number(totalAmount),
            cart: cartItems.map(item => ({
              productId: item.productId,
              name: item.name,
              price: Number(item.price),
              quantity: Number(item.quantity),
              imageUrl: item.imageUrl || '',
              category: item.category || '',
              petType: item.petType || ''
            })),
            status: status === 'exito' ? 'pagado' : 'pendiente',
            metodoEntrega: 'Retiro en Tienda',
            createdAt: serverTimestamp(),
            userId: auth.currentUser?.uid || 'guest',
            clientEmail: auth.currentUser?.email || 'No registrado',
            clientPhone: auth.currentUser?.phoneNumber || 'No registrado'
          };

          await addDoc(collection(db, 'orders'), orderData);
          
          // Limpiar el carrito únicamente DESPUÉS de guardar con éxito la orden
          clearCart();
        } catch (error) {
          console.error('[CheckoutResult] Error al registrar la orden en Firestore:', error);
          alert('Hubo un problema al registrar tu compra en la base de datos. Guarda tu número de referencia para la recogida.');
        }
      }
    };

    saveOrderToFirestore();
  }, [status, cartItems, prefId, amount, cartTotal, clearCart]);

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
              El pago ha sido procesado de forma segura y tu pedido está registrado en el sistema.
            </p>
            <div className="receipt-details">
              <div className="receipt-row">
                <span>Referencia:</span>
                <code>{prefId}</code>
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
