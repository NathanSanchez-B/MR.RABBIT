import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MOCK_PRODUCTS } from './Catalog';
import { useCart } from '../hooks/useCart';
import { db } from '../services/firebase';
import { doc, getDoc } from 'firebase/firestore';
import './ProductDetail.css';

function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    // Los productos de ejemplo solo existen en desarrollo; en producción nunca se muestran.
    const findDevFallback = () =>
      import.meta.env.DEV ? MOCK_PRODUCTS.find((p) => p.productId === id) || null : null;

    const fetchProduct = async () => {
      setLoading(true);
      try {
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data();
          // Productos pausados (o sin isActive explícito, igual que en el catálogo y el checkout)
          // se tratan como inexistentes.
          setProduct(data.isActive === true ? { productId: docSnap.id, ...data } : null);
        } else {
          setProduct(findDevFallback());
        }
      } catch (err) {
        console.error("Error al obtener detalles de producto desde Firestore:", err);
        setProduct(findDevFallback());
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <main className="detail-loading-container">
        <p>Cargando detalles...</p>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="detail-error-container">
        <h2>Producto No Encontrado</h2>
        <p>Lo sentimos, el producto solicitado no existe o ha sido retirado.</p>
        <Link to="/catalogo" className="btn-primary">Volver al Catálogo</Link>
      </main>
    );
  }

  const handleIncrement = () => {
    if (product.stock && quantity >= product.stock) {
      alert(`Stock máximo disponible alcanzado (${product.stock} unidades).`);
      return;
    }
    setQuantity((q) => q + 1);
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity((q) => q - 1);
    }
  };

  const handleAdd = () => {
    addToCart(product, quantity);
  };

  return (
    <main className="product-detail-container">
      <div className="back-nav">
        <Link to="/catalogo" className="back-link">&larr; Volver al catálogo</Link>
      </div>

      <div className="product-detail-grid">
        <div className="product-detail-media">
          <span className="detail-badge">{product.petType}</span>
          <img src={product.imageUrl} alt={product.name} className="detail-img" />
        </div>

        <div className="product-detail-info">
          <span className="detail-cat-label">{product.category}</span>
          <h1 className="detail-name">{product.name}</h1>
          <p className="detail-price">${product.price.toFixed(2)} MXN</p>
          
          <div className="detail-stock-status">
            {product.stock > 0 ? (
              <span className="stock-in">Disponible: {product.stock} unidades</span>
            ) : (
              <span className="stock-out">Agotado temporalmente</span>
            )}
          </div>

          <div className="detail-divider"></div>

          <p className="detail-desc">{product.description}</p>

          <div className="detail-divider"></div>

          {product.stock > 0 && (
            <div className="detail-purchase-section">
              <div className="qty-selector">
                <button className="qty-btn" onClick={handleDecrement} disabled={quantity <= 1}>-</button>
                <span className="qty-value">{quantity}</span>
                <button className="qty-btn" onClick={handleIncrement}>+</button>
              </div>

              <button className="btn-add-cart-detail" onClick={handleAdd}>
                Añadir al carrito
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default ProductDetail;
