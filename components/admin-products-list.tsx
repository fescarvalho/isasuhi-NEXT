"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  Pencil,
  Search,
  Image as ImageIcon,
  Trash2,
  X,
  Star,
  Flame,
  Loader2,
} from "lucide-react";
import { deleteProduct } from "@/app/actions";
import { toast } from "sonner";

interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  imageUrl: string | null;
  categoryId: string;
  isFeatured?: boolean;
  isBanner?: boolean;
}

interface Category {
  id: string;
  name: string;
}

interface AdminProductsListProps {
  products: Product[];
  categories: Category[];
}

export function AdminProductsList({ products, categories }: AdminProductsListProps) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<string>("ALL");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const categoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of categories) {
      map.set(cat.id, cat.name);
    }
    return map;
  }, [categories]);

  const countsByCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const product of products) {
      map.set(product.categoryId, (map.get(product.categoryId) || 0) + 1);
    }
    return map;
  }, [products]);

  const featuredCount = useMemo(
    () => products.filter((p) => p.isFeatured).length,
    [products],
  );
  const bannerCount = useMemo(
    () => products.filter((p) => p.isBanner).length,
    [products],
  );

  const filteredProducts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return products.filter((product) => {
      if (selectedFilter === "FEATURED" && !product.isFeatured) return false;
      if (selectedFilter === "BANNER" && !product.isBanner) return false;
      if (
        selectedFilter !== "ALL" &&
        selectedFilter !== "FEATURED" &&
        selectedFilter !== "BANNER" &&
        product.categoryId !== selectedFilter
      ) {
        return false;
      }

      if (!term) return true;

      const catName = (categoryNameById.get(product.categoryId) || "").toLowerCase();
      return (
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term) ||
        catName.includes(term) ||
        product.id.toLowerCase().includes(term)
      );
    });
  }, [products, searchTerm, selectedFilter, categoryNameById]);

  async function handleDelete(product: Product) {
    if (!window.confirm(`Certeza que deseja excluir "${product.name}"?`)) return;

    setDeletingId(product.id);
    try {
      const formData = new FormData();
      formData.append("id", product.id);
      const result = await deleteProduct(formData);

      if (result?.success) {
        toast.success(`"${product.name}" excluído com sucesso!`);
        router.refresh();
      } else {
        toast.error("Erro ao excluir produto.");
      }
    } catch {
      toast.error("Ocorreu um erro ao tentar excluir o produto.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* --- BARRA DE TOPO: BUSCA E BOTÃO NOVO --- */}
      <div className="flex flex-col md:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-lg">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Buscar por nome, descrição ou categoria..."
            className="w-full pl-10 pr-10 py-3 rounded-xl bg-white border border-gray-200 focus:ring-2 focus:ring-sushi-red focus:border-transparent outline-none text-sm font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              aria-label="Limpar busca"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 p-1"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <Link
          href="/admin/produtos/novo"
          className="bg-green-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-green-700 transition flex items-center justify-center gap-2 shadow-sm shrink-0"
        >
          <Plus size={20} />
          Novo Produto
        </Link>
      </div>

      {/* --- FILTROS RÁPIDOS NO MOBILE (SEM SCROLL HORIZONTAL) --- */}
      <div className="md:hidden space-y-2.5">
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setSelectedFilter("ALL")}
            className={`px-2 py-2.5 rounded-xl text-xs font-bold border transition-all text-center ${
              selectedFilter === "ALL"
                ? "bg-gray-900 text-white border-gray-900 shadow-sm"
                : "bg-white text-gray-600 border-gray-200"
            }`}
          >
            Todos ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setSelectedFilter("FEATURED")}
            className={`flex items-center justify-center gap-1 px-2 py-2.5 rounded-xl text-xs font-bold border transition-all ${
              selectedFilter === "FEATURED"
                ? "bg-orange-500 text-white border-orange-500 shadow-sm"
                : "bg-white text-orange-600 border-orange-200"
            }`}
          >
            <Star size={12} className="fill-current shrink-0" />
            <span>Destaq. ({featuredCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedFilter("BANNER")}
            className={`flex items-center justify-center gap-1 px-2 py-2.5 rounded-xl text-xs font-bold border transition-all ${
              selectedFilter === "BANNER"
                ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                : "bg-white text-blue-600 border-blue-200"
            }`}
          >
            <Flame size={12} className="fill-current shrink-0" />
            <span>Banner ({bannerCount})</span>
          </button>
        </div>

        <select
          aria-label="Filtrar por categoria"
          value={
            selectedFilter === "ALL" ||
            selectedFilter === "FEATURED" ||
            selectedFilter === "BANNER"
              ? ""
              : selectedFilter
          }
          onChange={(e) => setSelectedFilter(e.target.value || "ALL")}
          className="w-full px-3.5 py-3 rounded-xl bg-white border border-gray-200 text-sm font-bold text-gray-700 outline-none focus:border-sushi-red"
        >
          <option value="">Todas as categorias ({products.length})</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name} ({countsByCategory.get(cat.id) || 0})
            </option>
          ))}
        </select>
      </div>

      {/* --- FILTROS RÁPIDOS NO DESKTOP (QUEBRA EM LINHAS, SEM SCROLL HORIZONTAL) --- */}
      <div className="hidden md:flex md:flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedFilter("ALL")}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition-all ${
            selectedFilter === "ALL"
              ? "bg-gray-900 text-white border-gray-900 shadow-sm"
              : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"
          }`}
        >
          Todos ({products.length})
        </button>

        <button
          type="button"
          onClick={() => setSelectedFilter("FEATURED")}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition-all ${
            selectedFilter === "FEATURED"
              ? "bg-orange-500 text-white border-orange-500 shadow-sm"
              : "bg-white text-orange-600 border-orange-200 hover:bg-orange-50"
          }`}
        >
          <Star size={13} className="fill-current" />
          Destaques ({featuredCount})
        </button>

        <button
          type="button"
          onClick={() => setSelectedFilter("BANNER")}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition-all ${
            selectedFilter === "BANNER"
              ? "bg-blue-600 text-white border-blue-600 shadow-sm"
              : "bg-white text-blue-600 border-blue-200 hover:bg-blue-50"
          }`}
        >
          <Flame size={13} className="fill-current" />
          Banner ({bannerCount})
        </button>

        {categories.map((cat) => {
          const count = countsByCategory.get(cat.id) || 0;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedFilter(cat.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition-all ${
                selectedFilter === cat.id
                  ? "bg-sushi-red text-white border-sushi-red shadow-sm"
                  : "bg-white text-gray-600 border-gray-200 hover:border-sushi-red"
              }`}
            >
              {cat.name} ({count})
            </button>
          );
        })}
      </div>

      {/* --- CONTADOR DE RESULTADOS --- */}
      <div className="flex items-center justify-between text-xs font-semibold text-gray-400 px-1">
        <span>
          Exibindo <strong className="text-gray-700">{filteredProducts.length}</strong> de{" "}
          {products.length} produtos
        </span>
        {(searchTerm || selectedFilter !== "ALL") && (
          <button
            type="button"
            onClick={() => {
              setSearchTerm("");
              setSelectedFilter("ALL");
            }}
            className="text-sushi-red hover:underline font-bold"
          >
            Limpar filtros
          </button>
        )}
      </div>

      {/* --- LISTA DE PRODUTOS --- */}
      <div className="grid grid-cols-1 gap-3">
        {filteredProducts.map((product) => {
          const categoryName = categoryNameById.get(product.categoryId) || "Sem categoria";
          const isDeleting = deletingId === product.id;

          return (
            <div
              key={product.id}
              className="flex items-center gap-3.5 p-4 bg-white border border-gray-100 rounded-2xl shadow-sm hover:border-orange-200 hover:shadow-md transition-all group"
            >
              {/* 1. FOTO PEQUENA */}
              <Link
                href={`/admin/produtos/${product.id}`}
                className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 bg-gray-50 rounded-xl overflow-hidden flex items-center justify-center border border-gray-100"
              >
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <ImageIcon className="text-gray-300" size={24} />
                )}
              </Link>

              {/* 2. CONTEÚDO */}
              <div className="flex-1 min-w-0 flex flex-col justify-center">
                <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md">
                    {categoryName}
                  </span>
                  {product.isFeatured && (
                    <span className="text-[10px] bg-orange-100 text-orange-700 px-2 py-0.5 rounded-md font-bold inline-flex items-center gap-1">
                      <Star size={10} className="fill-current" /> Destaque
                    </span>
                  )}
                  {product.isBanner && (
                    <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-md font-bold inline-flex items-center gap-1">
                      <Flame size={10} className="fill-current" /> Banner
                    </span>
                  )}
                </div>

                <Link
                  href={`/admin/produtos/${product.id}`}
                  className="font-bold text-gray-800 text-base truncate hover:text-sushi-red transition-colors"
                >
                  {product.name}
                </Link>

                <p className="text-xs text-gray-500 truncate mt-0.5">
                  {product.description || "Sem descrição"}
                </p>

                <div className="flex items-center gap-2 mt-1.5">
                  <span className="font-black text-sushi-red text-base">
                    {new Intl.NumberFormat("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    }).format(product.price)}
                  </span>
                </div>
              </div>

              {/* 3. BOTÕES AÇÕES */}
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href={`/admin/produtos/${product.id}`}
                  className="px-3.5 py-2.5 bg-gray-50 text-gray-700 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-colors flex items-center gap-1.5 font-bold text-xs"
                  title="Editar produto"
                >
                  <Pencil size={16} />
                  <span className="hidden sm:inline">Editar</span>
                </Link>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => handleDelete(product)}
                  className="p-2.5 bg-gray-50 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors disabled:opacity-50"
                  title="Excluir produto"
                  aria-label={`Excluir ${product.name}`}
                >
                  {isDeleting ? (
                    <Loader2 size={18} className="animate-spin text-red-500" />
                  ) : (
                    <Trash2 size={18} />
                  )}
                </button>
              </div>
            </div>
          );
        })}

        {filteredProducts.length === 0 && (
          <div className="text-center py-14 bg-white rounded-2xl border border-dashed border-gray-200 space-y-2">
            <p className="text-gray-500 font-semibold">Nenhum produto encontrado.</p>
            {(searchTerm || selectedFilter !== "ALL") && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedFilter("ALL");
                }}
                className="text-xs font-bold text-sushi-red hover:underline"
              >
                Mostrar todos os produtos
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
