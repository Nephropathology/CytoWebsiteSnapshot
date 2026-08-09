import React, { createContext, useContext, useCallback, useEffect, useMemo, useState } from 'react';

/* brief 50: a REAL client-side cart (not the old fake in-place confirm). Items
   live in state + localStorage; the header cart button opens a slide-out
   drawer (CartDrawer.jsx). No payment backend exists in this storefront, so
   checkout hands over to the live cytoled.com store - honest, no fake flow. */

const KEY = 'cyto-cart-v1';
const Ctx = createContext(null);
export const useCart = () => useContext(Ctx);

function readItems() {
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((i) => i && i.id && typeof i.price === 'number' && i.qty > 0) : [];
  } catch (_) { return []; }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readItems);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (_) {}
  }, [items]);

  const add = useCallback((item) => {
    setItems((cur) => {
      const hit = cur.find((i) => i.id === item.id);
      if (hit) return cur.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
      return [...cur, { ...item, qty: 1 }];
    });
  }, []);
  const remove = useCallback((id) => setItems((cur) => cur.filter((i) => i.id !== id)), []);
  const setQty = useCallback((id, qty) => {
    setItems((cur) => (qty <= 0 ? cur.filter((i) => i.id !== id) : cur.map((i) => (i.id === id ? { ...i, qty } : i))));
  }, []);

  const value = useMemo(() => {
    const count = items.reduce((n, i) => n + i.qty, 0);
    const total = items.reduce((n, i) => n + i.qty * i.price, 0);
    return { items, count, total, add, remove, setQty, open, setOpen };
  }, [items, add, remove, setQty, open]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
