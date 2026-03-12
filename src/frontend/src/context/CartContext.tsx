import { createContext, useCallback, useContext, useState } from "react";
import type { Product } from "../backend";

export interface CartItem {
  product: Product;
  selectedSize: string;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  addItem: (product: Product, selectedSize: string, quantity?: number) => void;
  removeItem: (productId: bigint, selectedSize: string) => void;
  updateQuantity: (
    productId: bigint,
    selectedSize: string,
    quantity: number,
  ) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: bigint;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const addItem = useCallback(
    (product: Product, selectedSize: string, quantity = 1) => {
      setItems((prev) => {
        const existing = prev.find(
          (i) => i.product.id === product.id && i.selectedSize === selectedSize,
        );
        if (existing) {
          return prev.map((i) =>
            i.product.id === product.id && i.selectedSize === selectedSize
              ? { ...i, quantity: i.quantity + quantity }
              : i,
          );
        }
        return [...prev, { product, selectedSize, quantity }];
      });
      setIsOpen(true);
    },
    [],
  );

  const removeItem = useCallback((productId: bigint, selectedSize: string) => {
    setItems((prev) =>
      prev.filter(
        (i) => !(i.product.id === productId && i.selectedSize === selectedSize),
      ),
    );
  }, []);

  const updateQuantity = useCallback(
    (productId: bigint, selectedSize: string, quantity: number) => {
      if (quantity <= 0) {
        setItems((prev) =>
          prev.filter(
            (i) =>
              !(i.product.id === productId && i.selectedSize === selectedSize),
          ),
        );
        return;
      }
      setItems((prev) =>
        prev.map((i) =>
          i.product.id === productId && i.selectedSize === selectedSize
            ? { ...i, quantity }
            : i,
        ),
      );
    },
    [],
  );

  const clearCart = useCallback(() => setItems([]), []);
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce(
    (sum, i) => sum + i.product.price * BigInt(i.quantity),
    0n,
  );

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
        isOpen,
        openCart,
        closeCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
