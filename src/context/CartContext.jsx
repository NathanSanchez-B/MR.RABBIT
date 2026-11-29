import { createContext, useState, useEffect } from 'react';

// eslint-disable-next-line react-refresh/only-export-components
export const CartContext = createContext();

export function CartProvider({ children }) {
  // Cargar el carrito desde localStorage en el estado inicial
  const [cartItems, setCartItems] = useState(() => {
    const savedCart = localStorage.getItem('mr_rabbit_cart');
    if (savedCart) {
      try {
        return JSON.parse(savedCart);
      } catch (e) {
        console.error("Error al cargar el carrito del localStorage", e);
      }
    }
    return [];
  });

  // Guardar el carrito en localStorage cada vez que cambia
  useEffect(() => {
    localStorage.setItem('mr_rabbit_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product, quantity = 1) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((item) => item.productId === product.productId);
      
      if (existingItem) {
        // Validar límite del stock si el producto lo requiere
        const newQty = existingItem.quantity + quantity;
        if (product.stock !== undefined && newQty > product.stock) {
          alert(`Lo sentimos, no hay suficiente stock disponible. Stock máximo: ${product.stock}`);
          return prevItems;
        }
        return prevItems.map((item) =>
          item.productId === product.productId
            ? { ...item, stock: product.stock ?? item.stock, quantity: newQty }
            : item
        );
      }
      
      // Si el producto no estaba en el carrito
      if (product.stock !== undefined && quantity > product.stock) {
        alert(`Lo sentimos, no hay suficiente stock disponible. Stock máximo: ${product.stock}`);
        return prevItems;
      }
      
      return [...prevItems, {
        productId: product.productId,
        name: product.name,
        price: product.price,
        stock: product.stock,
        imageUrl: product.imageUrl,
        category: product.category,
        petType: product.petType,
        quantity
      }];
    });
  };

  const removeFromCart = (productId) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.productId !== productId));
  };

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    const currentItem = cartItems.find((item) => item.productId === productId);
    if (currentItem && currentItem.stock !== undefined && newQuantity > currentItem.stock) {
      alert(`Lo sentimos, no hay suficiente stock disponible. Stock máximo: ${currentItem.stock}`);
      return;
    }
    
    setCartItems((prevItems) =>
      prevItems.map((item) => {
        if (item.productId !== productId) return item;
        if (item.stock !== undefined && newQuantity > item.stock) {
          return item;
        }
        return { ...item, quantity: newQuantity };
      })
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  // Cálculos globales
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    cartCount,
    cartTotal
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}
