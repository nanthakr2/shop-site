import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { generateIdempotencyKey, generateOrderNumber } from '../lib/validation';

const CartContext = createContext(null);

const CART_KEY = 'vaagai_cart_v1';
const DRAFT_KEY = 'vaagai_order_draft_v1';
const LAST_ORDER_KEY = 'vaagai_last_order_v1';

function safeLoad(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => safeLoad(CART_KEY, []));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [customerDraft, setCustomerDraft] = useState(() =>
    safeLoad(DRAFT_KEY, {
      name: '',
      mobile: '',
      address: '',
      availableTime: '',
    })
  );
  const [checkoutSession, setCheckoutSession] = useState(() => ({
    idempotencyKey: generateIdempotencyKey(),
    orderNumber: generateOrderNumber(),
  }));
  const [lastOrder, setLastOrder] = useState(() => {
    try {
      const raw = sessionStorage.getItem(LAST_ORDER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota errors
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(customerDraft));
    } catch {
      // ignore storage quota errors
    }
  }, [customerDraft]);

  const addItem = useCallback((product, weight, qty = 1) => {
    const unitPrice = Number(product?.prices?.[weight] ?? 0);
    if (!unitPrice || !product?.inStock) return;

    const lineKey = `${product.id}__${weight}`;
    setItems((prev) => {
      const existing = prev.find((i) => i.lineKey === lineKey);
      if (existing) {
        return prev.map((i) =>
          i.lineKey === lineKey ? { ...i, qty: Math.min(99, i.qty + qty) } : i
        );
      }
      return [
        ...prev,
        {
          lineKey,
          productId: product.id,
          name: product.name,
          quality: product.quality || 'Standard',
          category: product.category || '',
          image: product.image,
          weight,
          unitPrice,
          qty: Math.min(99, Math.max(1, qty)),
          isSample: Boolean(product.isSample),
        },
      ];
    });
    // Fresh cart changes generate a fresh checkout idempotency session
    setCheckoutSession({
      idempotencyKey: generateIdempotencyKey(),
      orderNumber: generateOrderNumber(),
    });
    setDrawerOpen(true);
  }, []);

  const updateQty = useCallback((lineKey, nextQty) => {
    setItems((prev) => {
      if (nextQty <= 0) return prev.filter((i) => i.lineKey !== lineKey);
      return prev.map((i) =>
        i.lineKey === lineKey ? { ...i, qty: Math.min(99, nextQty) } : i
      );
    });
    setCheckoutSession({
      idempotencyKey: generateIdempotencyKey(),
      orderNumber: generateOrderNumber(),
    });
  }, []);

  const removeItem = useCallback((lineKey) => {
    setItems((prev) => prev.filter((i) => i.lineKey !== lineKey));
    setCheckoutSession({
      idempotencyKey: generateIdempotencyKey(),
      orderNumber: generateOrderNumber(),
    });
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const refreshCheckoutSession = useCallback(() => {
    setCheckoutSession({
      idempotencyKey: generateIdempotencyKey(),
      orderNumber: generateOrderNumber(),
    });
  }, []);

  const completeOrder = useCallback((orderRecord) => {
    setLastOrder(orderRecord);
    try {
      sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(orderRecord));
    } catch {
      // ignore
    }
    setItems([]);
    setCustomerDraft({ name: '', mobile: '', address: '', availableTime: '' });
    setCheckoutSession({
      idempotencyKey: generateIdempotencyKey(),
      orderNumber: generateOrderNumber(),
    });
  }, []);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.qty, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      itemCount,
      subtotal,
      drawerOpen,
      setDrawerOpen,
      addItem,
      updateQty,
      removeItem,
      clearCart,
      customerDraft,
      setCustomerDraft,
      checkoutSession,
      refreshCheckoutSession,
      lastOrder,
      completeOrder,
    }),
    [
      items,
      itemCount,
      subtotal,
      drawerOpen,
      addItem,
      updateQty,
      removeItem,
      clearCart,
      customerDraft,
      checkoutSession,
      refreshCheckoutSession,
      lastOrder,
      completeOrder,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
