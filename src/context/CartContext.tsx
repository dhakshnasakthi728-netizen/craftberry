import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { effectivePrice } from '../lib/format';
import type { CartItem, Product } from '../types';

const STORAGE_KEY = 'craftberry_cart_v1';

interface CartState {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartState | undefined>(undefined);

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<{ product: Product; quantity: number }>;
    return Array.isArray(parsed)
      ? parsed.filter((i) => i?.product?.id && Number.isFinite(i.quantity) && i.quantity > 0)
      : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart); useState<CartItem[]>(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota / private-mode failures.
    }
  }, [items]);

  const addItem = useCallback((product: Product, quantity = 1) => {
    if (!product.is_available || product.stock < 1) return;
    setItems((current) => {
      const existing = current.find((i) => i.product.id === product.id);
      const nextQty = Math.min((existing?.quantity ?? 0) + quantity, product.stock);
      if (existing) {
        return current.map((i) => (i.product.id === product.id ? { ...i, product, quantity: nextQty } : i));
      }
      return [...current, { product, quantity: Math.min(quantity, product.stock) }];
    });
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((current) => current.filter((i) => i.product.id !== productId));
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    setItems((current) =>
      current.flatMap((i) => {
        if (i.product.id !== productId) return [i];
        const clamped = Math.min(Math.max(1, Math.floor(quantity)), Math.max(1, i.product.stock));
        return [{ ...i, quantity: clamped }];
      })
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo<CartState>(
    () => ({
      items,
      itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: items.reduce((sum, i) => sum + effectivePrice(i.product) * i.quantity, 0),
      addItem,
      removeItem,
      setQuantity,
      clearCart,
    }),
    [items, addItem, removeItem, setQuantity, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartState {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
