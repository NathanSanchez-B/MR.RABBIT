import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { auth } from '../services/firebase';
import './CartPage.css';

function CartPage() {
  const { cartItems, updateQuantity, removeFromCart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCheckout = async () => {
    if (!user) {
      navigate('/login?redirect=carrito');
      return;
    }

    if (cartItems.length === 0) {
      alert("El carrito está vacío.");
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
          items: cartItems.map(({ productId, name, quantity }) => ({ productId, name, quantity }))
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
      alert(`Hubo un error al iniciar el proceso de pago.\n${e.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <main className="cart-empty-container">
        <svg 
          className="cart-empty-icon" 
          width="120" 
          height="120" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="1.2" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          style={{ marginBottom: '24px', color: 'rgba(142, 34, 187, 0.3)' }}
        >
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </svg>
        <h2>Tu carrito está vacío</h2>
        <p>Parece que aún no has agregado productos a tu carrito de compras.</p>
        <Link to="/catalogo" className="btn-primary">Ver Productos</Link>
      </main>
    );
  }

  return (
    <main className="cart-page-container">
      <h1 className="cart-title">Carrito</h1>

      <div className="cart-layout">
        {/* Lista de Items */}
        <section className="cart-items-section">
          {cartItems.map((item) => (
            <div className="cart-item-card" key={item.productId}>
              <img src={item.imageUrl} alt={item.name} className="cart-item-img" />
              <div className="cart-item-info">
                <span className="cart-item-pet">{item.petType}</span>
                <h4 className="cart-item-name">{item.name}</h4>
                <p className="cart-item-unit-price">${item.price.toFixed(2)} MXN c/u</p>
              </div>

              <div className="cart-item-actions">
                <div className="qty-selector-cart">
                  <button className="qty-btn-cart" onClick={() => updateQuantity(item.productId, item.quantity - 1)}>-</button>
                  <span className="qty-value-cart">{item.quantity}</span>
                  <button className="qty-btn-cart" onClick={() => updateQuantity(item.productId, item.quantity + 1)}>+</button>
                </div>
                <button className="btn-remove-item" onClick={() => removeFromCart(item.productId)}>Eliminar</button>
              </div>

              <div className="cart-item-total">
                <span>${(item.price * item.quantity).toFixed(2)} MXN</span>
              </div>
            </div>
          ))}

          <div className="cart-actions-bottom">
            <button className="btn-clear-cart" onClick={clearCart}>Vaciar Carrito</button>
            <Link to="/catalogo" className="btn-continue-shopping">Seguir Comprando</Link>
          </div>
        </section>

        {/* Resumen del Pedido */}
        <aside className="cart-summary-card">
          <h3>Resumen de compra</h3>
          
          <div className="summary-row">
            <span>Subtotal</span>
            <span>${cartTotal.toFixed(2)} MXN</span>
          </div>

          <div className="summary-divider"></div>

          <div className="summary-row total-row">
            <span>Total</span>
            <span>${cartTotal.toFixed(2)} MXN</span>
          </div>

          <p className="mp-secure-tag">
            Transacción procesada de forma segura por MercadoPago.
          </p>

          <button 
            className="btn-checkout" 
            onClick={handleCheckout} 
            disabled={isProcessing}
          >
            {isProcessing ? 'Procesando...' : 'Proceder al Pago'}
          </button>
        </aside>
      </div>
    </main>
  );
}

export default CartPage;
