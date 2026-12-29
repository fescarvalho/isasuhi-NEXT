"use client";

import { useCartStore } from "@/store/cart-store";
import { ShoppingBag, ChevronRight } from "lucide-react";

export function CartFloat() {
  const { cart, total, totalItems, openCart } = useCartStore();

  if (cart.length === 0) return null;

  const itemsCount = totalItems();

  return (
    <div className="fixed bottom-[calc(16px+env(safe-area-inset-bottom))] inset-x-4 md:inset-x-auto md:right-6 md:bottom-6 z-50 pointer-events-none animate-fade-in">
      <button
        type="button"
        data-cart-trigger
        onClick={openCart}
        className="w-full md:w-auto pointer-events-auto bg-sushi-red hover:bg-red-700 text-white px-4 py-3.5 rounded-2xl shadow-2xl flex items-center justify-between gap-4 transition-all duration-200 active:scale-[0.98] cursor-pointer ring-4 ring-white/80"
      >
        <div className="flex items-center gap-3">
          <div className="bg-white text-sushi-red px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 shadow-sm">
            <ShoppingBag size={18} strokeWidth={2.5} />
            <span className="font-black text-sm">{itemsCount}</span>
          </div>
          <div className="text-left">
            <span className="block text-sm font-black uppercase tracking-wider leading-tight">
              Ver Sacola
            </span>
            <span className="block text-[11px] text-white/80 font-medium leading-tight">
              {itemsCount === 1 ? "1 item selecionado" : `${itemsCount} itens selecionados`}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 pl-2 border-l border-white/20">
          <span className="font-black text-base font-display whitespace-nowrap">
            {new Intl.NumberFormat("pt-BR", {
              style: "currency",
              currency: "BRL",
            }).format(total())}
          </span>
          <ChevronRight size={20} strokeWidth={3} />
        </div>
      </button>
    </div>
  );
}
