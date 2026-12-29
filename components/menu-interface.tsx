"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ProductCard } from "./product-card";
import { PromoBanner } from "./promo-banner";
import { Flame, Search, X, ListFilter, ChevronRight } from "lucide-react";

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

const HIGHLIGHTS_TAB_ID = "Destaques";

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
  const [activeTab, setActiveTab] = useState<string>(HIGHLIGHTS_TAB_ID);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState<boolean>(false);

  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const isProgrammaticScrollRef = useRef<boolean>(false);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const visibleCategories = useMemo(
    () => categories.filter((cat) => cat.products.length > 0),
    [categories],
  );

  const allProducts = useMemo(
    () => visibleCategories.flatMap((cat) => cat.products),
    [visibleCategories],
  );

  const bannerProduct = useMemo(
    () => allProducts.find((p) => p.isBanner === true),
    [allProducts],
  );

  const highlights = useMemo(
    () => allProducts.filter((p) => p.isFeatured === true).slice(0, 6),
    [allProducts],
  );

  const hasHighlightsSection = Boolean(bannerProduct || highlights.length > 0);

  const sectionIds = useMemo(() => {
    const ids: string[] = [];
    if (hasHighlightsSection) ids.push(HIGHLIGHTS_TAB_ID);
    for (const cat of visibleCategories) {
      ids.push(cat.name);
    }
    return ids;
  }, [hasHighlightsSection, visibleCategories]);

  const normalizedQuery = normalizeSearch(searchTerm);

  const searchResults = useMemo(() => {
    if (!normalizedQuery) return [];
    return allProducts.filter((product) => {
      const name = normalizeSearch(product.name);
      const desc = normalizeSearch(product.description || "");
      return name.includes(normalizedQuery) || desc.includes(normalizedQuery);
    });
  }, [allProducts, normalizedQuery]);

  // Trava scroll do fundo quando o modal de categorias está aberto
  useEffect(() => {
    if (!isCategoryMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isCategoryMenuOpen]);

  // Auto-centraliza a aba ativa na barra horizontal
  useEffect(() => {
    if (normalizedQuery) return;
    const tabEl = tabRefs.current[activeTab];
    if (tabEl) {
      tabEl.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, [activeTab, normalizedQuery]);

  // Scroll-Spy: atualiza a aba ativa conforme o cliente rola o cardápio
  useEffect(() => {
    if (normalizedQuery || sectionIds.length === 0) return;

    const handleScroll = () => {
      if (isProgrammaticScrollRef.current) return;

      const scrollOffset = 120;
      let currentId = sectionIds[0];

      for (const id of sectionIds) {
        const el = sectionRefs.current[id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= scrollOffset) {
          currentId = id;
        } else {
          break;
        }
      }

      setActiveTab((prev) => (prev === currentId ? prev : currentId));
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [normalizedQuery, sectionIds]);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    };
  }, []);

  const scrollToSection = (tabId: string) => {
    const wasSearching = Boolean(normalizedQuery);
    setIsCategoryMenuOpen(false);
    setSearchTerm("");
    setActiveTab(tabId);

    const performScroll = () => {
      const target = sectionRefs.current[tabId];
      if (!target) return;

      isProgrammaticScrollRef.current = true;
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);

      const stickyOffset = 78;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - stickyOffset;

      window.scrollTo({
        top: Math.max(0, targetTop),
        behavior: "smooth",
      });

      scrollTimerRef.current = setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 700);
    };

    if (wasSearching) {
      requestAnimationFrame(() => requestAnimationFrame(performScroll));
    } else {
      performScroll();
    }
  };

  return (
    <div>
      {/* --- BARRA HORIZONTAL STICKY + BOTÃO FIXO DE CATEGORIAS --- */}
      <div className="sticky top-0 z-30 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-gray-200/70 mb-5 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
        <div className="max-w-5xl mx-auto flex items-center">
          {/* Botão fixo para abrir lista completa de categorias */}
          <div className="pl-3 pr-2 py-2 border-r border-gray-200/80 shrink-0 bg-[#FAF8F5]/95 z-10">
            <button
              type="button"
              onClick={() => setIsCategoryMenuOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-gray-200 text-gray-800 hover:border-sushi-red hover:text-sushi-red text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer"
              aria-label="Abrir lista de todas as categorias"
            >
              <ListFilter size={15} className="text-sushi-red shrink-0" />
              <span>Categorias</span>
            </button>
          </div>

          {/* Abas horizontais com auto-centralização */}
          <div className="relative flex-1 min-w-0">
            <div className="flex overflow-x-auto gap-1 px-2 pr-10 no-scrollbar items-end">
              {hasHighlightsSection && (
                <button
                  ref={(el) => {
                    tabRefs.current[HIGHLIGHTS_TAB_ID] = el;
                  }}
                  type="button"
                  onClick={() => scrollToSection(HIGHLIGHTS_TAB_ID)}
                  className={`relative flex items-center gap-1.5 px-3.5 py-3.5 whitespace-nowrap text-sm font-semibold transition-colors duration-200 cursor-pointer ${
                    !normalizedQuery && activeTab === HIGHLIGHTS_TAB_ID
                      ? "text-sushi-red"
                      : "text-gray-400 hover:text-gray-700"
                  }`}
                >
                  <Flame
                    size={15}
                    className={
                      !normalizedQuery && activeTab === HIGHLIGHTS_TAB_ID
                        ? "text-orange-500"
                        : ""
                    }
                    fill={
                      !normalizedQuery && activeTab === HIGHLIGHTS_TAB_ID
                        ? "currentColor"
                        : "none"
                    }
                  />
                  Destaques
                  {!normalizedQuery && activeTab === HIGHLIGHTS_TAB_ID && (
                    <span className="absolute bottom-0 left-2 right-2 h-[2.5px] bg-sushi-red rounded-full" />
                  )}
                </button>
              )}

              {visibleCategories.map((category) => (
                <button
                  ref={(el) => {
                    tabRefs.current[category.name] = el;
                  }}
                  type="button"
                  key={category.id}
                  onClick={() => scrollToSection(category.name)}
                  className={`relative px-3.5 py-3.5 whitespace-nowrap text-sm font-semibold transition-colors duration-200 cursor-pointer ${
                    !normalizedQuery && activeTab === category.name
                      ? "text-sushi-red"
                      : "text-gray-400 hover:text-gray-700"
                  }`}
                >
                  {getCategoryDisplayName(category.name)}
                  {!normalizedQuery && activeTab === category.name && (
                    <span className="absolute bottom-0 left-2 right-2 h-[2.5px] bg-sushi-red rounded-full" />
                  )}
                </button>
              ))}
            </div>

            {/* Degradê suave indicando continuação horizontal */}
            <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-10 bg-gradient-to-l from-[#FAF8F5] to-transparent" />
          </div>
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

      {/* --- CONTEÚDO DO CARDÁPIO --- */}
      <div className="px-4 pb-32 max-w-5xl mx-auto min-h-[60vh]">
        {normalizedQuery ? (
          <div>
            <div className="flex items-center justify-between mb-5 gap-2">
              <h2 className="text-xl font-bold text-gray-800 font-display pl-3 border-l-[3px] border-sushi-red">
                Resultados para &ldquo;{searchTerm.trim()}&rdquo; ({searchResults.length})
              </h2>
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="text-xs font-bold text-sushi-red hover:underline shrink-0"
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
          <div className="space-y-12">
            {/* SEÇÃO 0: DESTAQUES */}
            {hasHighlightsSection && (
              <section
                ref={(el) => {
                  sectionRefs.current[HIGHLIGHTS_TAB_ID] = el;
                }}
                className="scroll-mt-24"
              >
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

                {highlights.length > 0 && (
                  <div>
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-red-500 rounded-lg flex items-center justify-center">
                        <Flame className="text-white" size={18} />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-800 font-display">
                        Os Mais Pedidos
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {highlights.map((product) => (
                        <ProductCard
                          key={`highlight-${product.id}`}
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
              </section>
            )}

            {/* SEÇÕES CONTÍNUAS POR CATEGORIA (NA ORDEM OFICIAL) */}
            {visibleCategories.map((category) => (
              <section
                key={category.id}
                ref={(el) => {
                  sectionRefs.current[category.name] = el;
                }}
                className="scroll-mt-24"
              >
                <div className="flex items-baseline justify-between mb-5 pl-3 border-l-[3px] border-sushi-red">
                  <h2 className="text-2xl font-bold text-gray-800 font-display">
                    {getCategoryDisplayName(category.name)}
                  </h2>
                  <span className="text-xs font-semibold text-gray-400">
                    {category.products.length}{" "}
                    {category.products.length === 1 ? "item" : "itens"}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {category.products.map((product) => (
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
              </section>
            ))}
          </div>
        )}
      </div>

      {/* --- MODAL / BOTTOM SHEET COM TODAS AS CATEGORIAS (VIA PORTAL NO BODY) --- */}
      {isCategoryMenuOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center">
            <div
              className="fixed inset-0 bg-black/55 backdrop-blur-xs"
              onClick={() => setIsCategoryMenuOpen(false)}
            />

            <div className="relative z-10 w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[82dvh] flex flex-col overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                <div>
                  <h3 className="font-black text-lg text-gray-900 font-display">
                    Categorias do Cardápio
                  </h3>
                  <p className="text-xs text-gray-400 font-medium">
                    Toque para ir direto à seção
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCategoryMenuOpen(false)}
                  aria-label="Fechar categorias"
                  className="p-2 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors cursor-pointer"
                >
                  <X size={22} />
                </button>
              </div>

              <div className="overflow-y-auto p-3 space-y-1.5 pb-[calc(16px+env(safe-area-inset-bottom))]">
                {hasHighlightsSection && (
                  <button
                    type="button"
                    onClick={() => scrollToSection(HIGHLIGHTS_TAB_ID)}
                    className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl text-left transition-all cursor-pointer ${
                      activeTab === HIGHLIGHTS_TAB_ID
                        ? "bg-red-50 text-sushi-red font-black ring-1 ring-sushi-red/20"
                        : "hover:bg-gray-50 text-gray-800 font-bold"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 text-sm">
                      <Flame size={16} className="text-orange-500 fill-orange-500" />
                      Os Mais Pedidos (Destaques)
                    </span>
                    <ChevronRight size={16} className="opacity-50" />
                  </button>
                )}

                {visibleCategories.map((category, index) => {
                  const isActive = activeTab === category.name;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => scrollToSection(category.name)}
                      className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl text-left transition-all cursor-pointer ${
                        isActive
                          ? "bg-red-50 text-sushi-red font-black ring-1 ring-sushi-red/20"
                          : "hover:bg-gray-50 text-gray-800 font-bold"
                      }`}
                    >
                      <span className="flex items-center gap-3 text-sm">
                        <span
                          className={`w-6 h-6 rounded-lg text-[11px] font-black flex items-center justify-center ${
                            isActive
                              ? "bg-sushi-red text-white"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {index + 1}
                        </span>
                        {getCategoryDisplayName(category.name)}
                      </span>

                      <span className="flex items-center gap-2 text-xs text-gray-400 font-semibold">
                        {category.products.length}
                        <ChevronRight size={16} className="opacity-60" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
