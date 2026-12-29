"use client";

import { useMemo, useState } from "react";
import { ProductCard } from "./product-card";
import { PromoBanner } from "./promo-banner";
import { Flame, Search, X } from "lucide-react";

interface Product {
  id: string;
  name: string;
  price: number;
  description: string | null;
  imageUrl: string | null;
  categoryId: string;
  isFeatured: boolean;
  isBanner: boolean;
}

interface Category {
  id: string;
  name: string;
  products: Product[];
}

interface MenuInterfaceProps {
  categories: Category[];
  isStoreOpen: boolean;
}

function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function getCategoryDisplayName(name: string) {
  return name === "Hot Rolls" ? "Fritos" : name;
}

export function MenuInterface({ categories, isStoreOpen }: MenuInterfaceProps) {
  const [activeTab, setActiveTab] = useState<string>("Destaques");
  const [searchTerm, setSearchTerm] = useState<string>("");

  const activeCategoryData = categories.find((cat) => cat.name === activeTab);

  const allProducts = useMemo(
    () => categories.flatMap((cat) => cat.products),
    [categories],
  );

  const bannerProduct = allProducts.find((p) => p.isBanner === true);

  const highlights = allProducts
    .filter((p) => p.isFeatured === true)
    .slice(0, 6);

  const normalizedQuery = normalizeSearch(searchTerm);

  const searchResults = useMemo(() => {
    if (!normalizedQuery) return [];
    return allProducts.filter((product) => {
      const name = normalizeSearch(product.name);
      const desc = normalizeSearch(product.description || "");
      return name.includes(normalizedQuery) || desc.includes(normalizedQuery);
    });
  }, [allProducts, normalizedQuery]);

  const handleSelectTab = (tabName: string) => {
    setSearchTerm("");
    setActiveTab(tabName);
  };

  return (
    <div>
      {/* --- NAVEGAÇÃO COM UNDERLINE --- */}
      <div className="sticky top-0 z-30 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-gray-200/60 pt-2 pb-0 mb-5">
        <div className="relative max-w-5xl mx-auto">
          <div className="flex overflow-x-auto gap-1 px-4 pr-10 no-scrollbar md:justify-center justify-start items-end">
            <button
              type="button"
              onClick={() => handleSelectTab("Destaques")}
              className={`relative flex items-center gap-1.5 px-4 py-3 whitespace-nowrap text-sm font-semibold transition-all duration-300 ${
                !normalizedQuery && activeTab === "Destaques"
                  ? "text-sushi-red"
                  : "text-gray-400 hover:text-gray-700"
              }`}
            >
              <Flame
                size={16}
                className={!normalizedQuery && activeTab === "Destaques" ? "text-orange-500" : ""}
                fill={!normalizedQuery && activeTab === "Destaques" ? "currentColor" : "none"}
              />
              Destaques
              {!normalizedQuery && activeTab === "Destaques" && (
                <span className="absolute bottom-0 left-2 right-2 h-[2.5px] bg-sushi-red rounded-full tab-underline" />
              )}
            </button>

            {categories.map((category) => (
              <button
                type="button"
                key={category.id}
                onClick={() => handleSelectTab(category.name)}
                className={`relative px-4 py-3 whitespace-nowrap text-sm font-semibold transition-all duration-300 ${
                  !normalizedQuery && activeTab === category.name
                    ? "text-sushi-red"
                    : "text-gray-400 hover:text-gray-700"
                }`}
              >
                {getCategoryDisplayName(category.name)}
                {!normalizedQuery && activeTab === category.name && (
                  <span className="absolute bottom-0 left-2 right-2 h-[2.5px] bg-sushi-red rounded-full tab-underline" />
                )}
              </button>
            ))}
          </div>

          {/* Indicador suave de rolagem horizontal no mobile */}
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-10 bg-gradient-to-l from-[#FAF8F5] to-transparent md:hidden" />
        </div>
      </div>

      {/* --- BUSCA RÁPIDA NO CARDÁPIO --- */}
      <div className="px-4 max-w-5xl mx-auto mb-6">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar no cardápio... (ex: combo, salmão, hot, temaki)"
            className="w-full pl-11 pr-10 py-3 bg-white border border-gray-200 rounded-2xl text-sm font-medium text-gray-800 placeholder:text-gray-400 shadow-sm outline-none focus:border-sushi-red focus:ring-2 focus:ring-sushi-red/15 transition-all"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              aria-label="Limpar busca"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-700"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="px-4 pb-32 animate-fade-up max-w-5xl mx-auto min-h-[60vh]">
        {/* --- RESULTADOS DA BUSCA --- */}
        {normalizedQuery ? (
          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-gray-800 font-display pl-3 border-l-[3px] border-sushi-red">
                Resultados para &ldquo;{searchTerm.trim()}&rdquo; ({searchResults.length})
              </h2>
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="text-xs font-bold text-sushi-red hover:underline"
              >
                Limpar busca
              </button>
            </div>

            {searchResults.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {searchResults.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={{
                      ...product,
                      price: Number(product.price),
                      description: product.description || "",
                    }}
                    isStoreOpen={isStoreOpen}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-300 space-y-2">
                <p className="text-gray-500 font-semibold">
                  Nenhum item encontrado com &ldquo;{searchTerm.trim()}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="text-xs font-bold text-sushi-red hover:underline"
                >
                  Voltar para o cardápio
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            {activeTab === "Destaques" && (
              <div>
                {bannerProduct && (
                  <PromoBanner
                    product={{
                      ...bannerProduct,
                      price: Number(bannerProduct.price),
                      description: bannerProduct.description || "",
                    }}
                    isStoreOpen={isStoreOpen}
                  />
                )}

                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-red-500 rounded-lg flex items-center justify-center">
                    <Flame className="text-white" size={18} />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800 font-display">
                    Os Mais Pedidos
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {highlights.length > 0 ? (
                    highlights.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={{
                          ...product,
                          price: Number(product.price),
                          description: product.description || "",
                        }}
                        isStoreOpen={isStoreOpen}
                      />
                    ))
                  ) : (
                    <div className="col-span-full text-center py-10 bg-white rounded-xl border border-dashed border-gray-300">
                      <p className="text-gray-400">
                        Marque alguns produtos como Destaque no seu painel administrativo.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab !== "Destaques" && activeCategoryData && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 font-display mb-6 pl-3 border-l-[3px] border-sushi-red">
                  {getCategoryDisplayName(activeCategoryData.name)}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeCategoryData.products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={{
                        ...product,
                        price: Number(product.price),
                        description: product.description || "",
                      }}
                      isStoreOpen={isStoreOpen}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
