import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  imageUrl?: string | null;
}

export interface CartItem extends Product {
  quantity: number;
  observation?: string;
}

interface CartState {
  cart: CartItem[];
  isCartOpen: boolean;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, action: "increase" | "decrease") => void;
  updateObservation: (productId: string, observation: string) => void;
  total: () => number;
  totalItems: () => number;
  clearCart: () => void;
  openCart: () => void;
  toggleCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cart: [],
      isCartOpen: false,

      addToCart: (product) =>
        set((state) => {
          const existing = state.cart.find((item) => item.id === product.id);
          if (existing) {
            return {
              cart: state.cart.map((item) =>
                item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
              ),
            };
          }
          return {
            cart: [...state.cart, { ...product, quantity: 1 }],
          };
        }),

      removeFromCart: (id) =>
        set((state) => ({
          cart: state.cart.filter((item) => item.id !== id),
        })),

      updateQuantity: (id, action) =>
        set((state) => ({
          cart: state.cart
            .map((item) => {
              if (item.id === id) {
                const newQuantity =
                  action === "increase" ? item.quantity + 1 : item.quantity - 1;
                return { ...item, quantity: Math.max(0, newQuantity) };
              }
              return item;
            })
            .filter((item) => item.quantity > 0),
        })),

      updateObservation: (id, observation) =>
        set((state) => ({
          cart: state.cart.map((item) =>
            item.id === id ? { ...item, observation } : item,
          ),
        })),

      total: () => get().cart.reduce((acc, item) => acc + item.price * item.quantity, 0),

      totalItems: () => get().cart.reduce((acc, item) => acc + item.quantity, 0),

      clearCart: () => set({ cart: [] }),

      openCart: () => set({ isCartOpen: true }),

      toggleCart: () => set((state) => ({ isCartOpen: !state.isCartOpen })),
    }),
    {
      name: "isa-sushi-cart",
    },
  ),
);
