"use client";

import { useCartStore } from "@/store/cart-store";
import { ShoppingBag, Plus, Minus } from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";

interface ProductProps {
  product: {
    id: string;
    name: string;
    price: number;
    description: string;
    imageUrl?: string | null;
  };
  isStoreOpen: boolean;
}

export function ProductCard({ product, isStoreOpen }: ProductProps) {
  const addToCart = useCartStore((state) => state.addToCart);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const openCart = useCartStore((state) => state.openCart);
  const quantityInCart = useCartStore(
    (state) => state.cart.find((item) => item.id === product.id)?.quantity || 0,
  );

  const handleAddToCart = () => {
    if (!isStoreOpen) {
      toast.error("Loja Fechada", {
        description: "Não estamos aceitando pedidos no momento.",
      });
      return;
    }

    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      description: product.description,
      imageUrl: product.imageUrl,
    });

    toast.success(`${product.name} adicionado!`, {
      description: "Continue escolhendo ou finalize na sacola.",
      duration: 2500,
      icon: <ShoppingBag className="text-green-600" size={18} />,
      action: {
        label: "Ver Sacola",
        onClick: () => openCart(),
      },
    });
  };

  const priceFormatted = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(product.price);

  return (
    <div
      className={`group bg-white rounded-xl overflow-hidden border transition-all duration-300 flex flex-col h-full relative ${
        quantityInCart > 0
          ? "border-sushi-red/40 shadow-md ring-1 ring-sushi-red/15"
          : "border-gray-100 hover:border-gray-200 hover:shadow-lg"
      }`}
    >
      {/* Imagem */}
      <div className="h-48 sm:h-52 w-full bg-gray-50 relative overflow-hidden">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 bg-gray-50">
            <ShoppingBag size={28} strokeWidth={1.5} className="mb-1.5 opacity-40" />
            <span className="text-[11px] text-gray-400">Sem imagem</span>
          </div>
        )}

        {quantityInCart > 0 && (
          <span className="absolute top-2.5 right-2.5 bg-sushi-red text-white text-xs font-black px-2.5 py-1 rounded-full shadow-md">
            {quantityInCart} na sacola
          </span>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1">
        <h3 className="text-gray-800 font-bold text-lg sm:text-xl font-display leading-snug group-hover:text-sushi-red transition-colors mb-1.5">
          {product.name}
        </h3>

        {product.description && (
          <p className="text-gray-500 text-sm leading-relaxed mb-3 flex-1">
            {product.description}
          </p>
        )}

        <div className="flex items-center justify-between gap-2 mt-auto pt-3 border-t border-gray-100/80">
          <div className="text-sushi-darkRed text-lg font-bold font-display">
            {priceFormatted}
          </div>

          {quantityInCart > 0 && isStoreOpen ? (
            <div className="flex items-center gap-1 bg-red-50 border border-sushi-red/20 rounded-xl p-1">
              <button
                type="button"
                onClick={() => updateQuantity(product.id, "decrease")}
                aria-label={`Diminuir quantidade de ${product.name}`}
                className="w-8 h-8 rounded-lg bg-white text-sushi-red hover:bg-sushi-red hover:text-white flex items-center justify-center font-black shadow-sm transition-colors active:scale-95"
              >
                <Minus size={15} strokeWidth={3} />
              </button>
              <span className="min-w-[1.75rem] text-center font-black text-sm text-gray-900">
                {quantityInCart}
              </span>
              <button
                type="button"
                onClick={() => updateQuantity(product.id, "increase")}
                aria-label={`Aumentar quantidade de ${product.name}`}
                className="w-8 h-8 rounded-lg bg-sushi-red text-white hover:bg-red-700 flex items-center justify-center font-black shadow-sm transition-colors active:scale-95"
              >
                <Plus size={15} strokeWidth={3} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!isStoreOpen}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 active:scale-95 transition-all duration-200 ${
                isStoreOpen
                  ? "bg-sushi-red text-white hover:bg-red-700 shadow-sm"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed opacity-70"
              }`}
              title={isStoreOpen ? "Adicionar à sacola" : "Loja Fechada"}
            >
              <Plus size={15} strokeWidth={3} />
              Adicionar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
