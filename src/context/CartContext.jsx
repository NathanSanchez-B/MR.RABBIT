import { toCanonicalImageValue } from '../utils/resolveImage';
import { createContext, useState, useEffect, useRef, useCallback } from 'react';
import { toast } from 'sonner';

// eslint-disable-next-line react-refresh/only-export-components
export const CartContext = createContext();

function normalizeSelectedOptions(selectedOptions) {
  if (!selectedOptions || typeof selectedOptions !== 'object' || Array.isArray(selectedOptions)) {
    return null;
  }
  const keys = Object.keys(selectedOptions).sort();
  if (keys.length === 0) return null;

  const normalized = {};
  for (const key of keys) {
    const val = selectedOptions[key];
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      normalized[key] = String(val).trim();
    }
  }
  return Object.keys(normalized).length > 0 ? normalized : null;
}

function buildCartItemId(productId, selectedOptions) {
  const normalized = normalizeSelectedOptions(selectedOptions);
  if (!normalized) return String(productId);
  const suffix = Object.keys(normalized)
    .sort()
    .map((key) => `${key}:${normalized[key]}`)
    .join('|');
  return `${productId}__${suffix}`;
}

export function CartProvider({ children }) {
  // Cargar el carrito desde localStorage en el estado inicial y normalizar nombres de imagen
  const [cartItems, setCartItems] = useState(() => {
    const savedCart = localStorage.getItem('mr_rabbit_cart');
    if (savedCart) {
      try {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          return parsed.map((item) => {
            const pid = item.productId || item.id;
            const normalizedOpts = normalizeSelectedOptions(item.selectedOptions);
            return {
              ...item,
              productId: pid,
              imageUrl: toCanonicalImageValue(item, item.name),
              freeShipping: Boolean(item.freeShipping),
              selectedOptions: normalizedOpts,
              cartItemId: item.cartItemId || buildCartItemId(pid, normalizedOpts)
            };
          });
        }
      } catch (e) {
        console.error('Error al cargar el carrito del localStorage', e);
      }
    }
    return [];
  });

  // Micro-interacciones: confirmación verde 1.2s por producto, bounce del contador y drawer lateral
  const [recentlyAddedMap, setRecentlyAddedMap] = useState({});
  const [isCartBouncing, setIsCartBouncing] = useState(false);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const productTimersRef = useRef({});
  const bounceTimerRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('mr_rabbit_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    const timersMap = productTimersRef.current;
    return () => {
      Object.values(timersMap).forEach((timerId) => clearTimeout(timerId));
      if (bounceTimerRef.current) clearTimeout(bounceTimerRef.current);
    };
  }, []);

  const triggerAddedFeedback = useCallback((resolvedProductId) => {
    if (resolvedProductId) {
      setRecentlyAddedMap((prev) => ({ ...prev, [resolvedProductId]: true }));
      if (productTimersRef.current[resolvedProductId]) {
        clearTimeout(productTimersRef.current[resolvedProductId]);
      }
      productTimersRef.current[resolvedProductId] = setTimeout(() => {
        setRecentlyAddedMap((prev) => {
          const next = { ...prev };
          delete next[resolvedProductId];
          return next;
        });
      }, 1200);
    }

    setIsCartBouncing(false);
    if (bounceTimerRef.current) {
      clearTimeout(bounceTimerRef.current);
    }
    requestAnimationFrame(() => {
      setIsCartBouncing(true);
      bounceTimerRef.current = setTimeout(() => {
        setIsCartBouncing(false);
      }, 650);
    });
  }, []);

  const addToCart = (product, quantity = 1, optionsArg = null) => {
    const resolvedProductId = product.productId || product.id;
    const normalizedOptions = normalizeSelectedOptions(optionsArg || product.selectedOptions);
    const targetCartItemId = buildCartItemId(resolvedProductId, normalizedOptions);

    const totalForProduct = cartItems
      .filter((item) => item.productId === resolvedProductId)
      .reduce((sum, item) => sum + item.quantity, 0);

    if (product.stock !== undefined && totalForProduct + quantity > product.stock) {
      toast.warning(
        `No hay suficiente stock disponible para "${product.name}". Stock máximo: ${product.stock}`
      );
      return false;
    }

    setCartItems((prevItems) => {
      const existingItem = prevItems.find(
        (item) => (item.cartItemId || item.productId) === targetCartItemId
      );

      if (existingItem) {
        const newQty = existingItem.quantity + quantity;
        return prevItems.map((item) =>
          (item.cartItemId || item.productId) === targetCartItemId
            ? {
                ...item,
                cartItemId: targetCartItemId,
                price: product.price ?? item.price,
                stock: product.stock ?? item.stock,
                imageUrl: toCanonicalImageValue(product, product.name) || item.imageUrl,
                freeShipping: Boolean(product.freeShipping ?? item.freeShipping),
                selectedOptions: normalizedOptions,
                quantity: newQty
              }
            : item
        );
      }

      return [
        ...prevItems,
        {
          cartItemId: targetCartItemId,
          productId: resolvedProductId,
          name: product.name,
          price: product.price,
          stock: product.stock,
          imageUrl: toCanonicalImageValue(product, product.name),
          category: product.category,
          petType: product.petType,
          freeShipping: Boolean(product.freeShipping),
          selectedOptions: normalizedOptions,
          quantity
        }
      ];
    });

    triggerAddedFeedback(resolvedProductId);
    return true;
  };

  const removeFromCart = (targetId) => {
    setCartItems((prevItems) =>
      prevItems.filter((item) => (item.cartItemId || item.productId) !== targetId)
    );
  };

  const updateQuantity = (targetId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(targetId);
      return;
    }

    const currentItem = cartItems.find(
      (item) => (item.cartItemId || item.productId) === targetId
    );
    if (currentItem && currentItem.stock !== undefined) {
      const otherLinesQty = cartItems
        .filter(
          (item) =>
            item.productId === currentItem.productId &&
            (item.cartItemId || item.productId) !== targetId
        )
        .reduce((sum, item) => sum + item.quantity, 0);

      if (otherLinesQty + newQuantity > currentItem.stock) {
        toast.warning(
          `No hay suficiente stock disponible para "${currentItem.name}". Stock máximo: ${currentItem.stock}`
        );
        return;
      }
    }

    setCartItems((prevItems) =>
      prevItems.map((item) => {
        if ((item.cartItemId || item.productId) !== targetId) return item;
        if (item.stock !== undefined) {
          const otherLinesQty = prevItems
            .filter(
              (other) =>
                other.productId === item.productId &&
                (other.cartItemId || other.productId) !== targetId
            )
            .reduce((sum, other) => sum + other.quantity, 0);
          if (otherLinesQty + newQuantity > item.stock) {
            return item;
          }
        }
        return { ...item, quantity: newQuantity };
      })
    );
  };

  const replaceCartItems = useCallback((nextItems) => {
    setCartItems(nextItems);
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const openCartDrawer = useCallback(() => setIsCartDrawerOpen(true), []);
  const closeCartDrawer = useCallback(() => setIsCartDrawerOpen(false), []);
  const toggleCartDrawer = useCallback(() => setIsCartDrawerOpen((v) => !v), []);

  // Cálculos globales
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    replaceCartItems,
    clearCart,
    cartCount,
    cartTotal,
    recentlyAddedMap,
    isCartBouncing,
    isCartDrawerOpen,
    openCartDrawer,
    closeCartDrawer,
    toggleCartDrawer
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
