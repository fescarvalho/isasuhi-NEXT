"use client";

import { useState } from "react";
import { saveProduct, deleteProduct } from "@/app/actions";
import { ImageUpload } from "@/components/image-upload";
import { Save, Star, Flame, Trash2, Loader2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Category {
  id: string;
  name: string;
}

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  categoryId: string;
  isFeatured: boolean;
  isBanner: boolean;
}

interface ProductFormProps {
  product?: Product;
  categories: Category[];
  isNew: boolean;
}

export function ProductForm({ product, categories, isNew }: ProductFormProps) {
  const [imageUrl, setImageUrl] = useState<string>(product?.imageUrl || "");
  const [priceInput, setPriceInput] = useState<string>(
    product?.price ? String(product.price) : "",
  );
  const [description, setDescription] = useState<string>(product?.description || "");
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  const parsedPrice = Number(priceInput);
  const formattedPricePreview =
    priceInput !== "" && !Number.isNaN(parsedPrice) && parsedPrice >= 0
      ? new Intl.NumberFormat("pt-BR", {
          style: "currency",
          currency: "BRL",
        }).format(parsedPrice)
      : null;

  async function handleAction(formData: FormData) {
    if (isSaving || isDeleting) return;
    setIsSaving(true);

    try {
      const result = await saveProduct(formData);

      if (result?.success) {
        toast.success(isNew ? "Produto cadastrado com sucesso!" : "Alterações salvas!");
        router.push("/admin/produtos");
        router.refresh();
      } else {
        toast.error(result?.error || "Houve um problema ao salvar.");
        setIsSaving(false);
      }
    } catch (error) {
      console.error(error);
      toast.error("Erro crítico no sistema.");
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!product || isDeleting || isSaving) return;
    if (!window.confirm(`Certeza que deseja excluir "${product.name}"?`)) return;

    setIsDeleting(true);
    try {
      const fd = new FormData();
      fd.append("id", product.id);
      const result = await deleteProduct(fd);
      if (result?.success) {
        toast.success("Produto excluído com sucesso!");
        router.push("/admin/produtos");
        router.refresh();
      } else {
        toast.error("Erro ao excluir produto.");
        setIsDeleting(false);
      }
    } catch {
      toast.error("Erro ao tentar excluir.");
      setIsDeleting(false);
    }
  }

  return (
    <form
      action={handleAction}
      className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-200 space-y-6"
    >
      {!isNew && <input type="hidden" name="id" value={product?.id} />}

      {/* --- UPLOAD DE IMAGEM --- */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-bold text-gray-700">Foto do Prato</label>
          <span className="text-xs text-gray-400">Opcional • PNG ou JPG</span>
        </div>
        <ImageUpload
          value={imageUrl}
          onChange={(url) => setImageUrl(url)}
          onRemove={() => setImageUrl("")}
        />
        <input type="hidden" name="imageUrl" value={imageUrl} />
      </div>

      {/* --- CAMPOS --- */}
      <div className="space-y-4">
        <div>
          <label
            htmlFor="product-name"
            className="block text-sm font-bold text-gray-700 mb-1.5"
          >
            Nome do Produto *
          </label>
          <input
            id="product-name"
            name="name"
            defaultValue={product?.name || ""}
            required
            className="w-full p-3.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-sushi-red focus:border-transparent outline-none font-medium"
            placeholder="Ex: Combo Salmão (20 Peças)"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="product-price"
                className="block text-sm font-bold text-gray-700"
              >
                Preço (R$) *
              </label>
              {formattedPricePreview && (
                <span className="text-xs font-black text-sushi-red">
                  {formattedPricePreview}
                </span>
              )}
            </div>
            <input
              id="product-price"
              name="price"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              value={priceInput}
              onChange={(e) => setPriceInput(e.target.value)}
              required
              className="w-full p-3.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-sushi-red focus:border-transparent outline-none font-bold"
              placeholder="0.00"
            />
          </div>

          <div>
            <label
              htmlFor="product-category"
              className="block text-sm font-bold text-gray-700 mb-1.5"
            >
              Categoria *
            </label>
            <select
              id="product-category"
              name="categoryId"
              defaultValue={product?.categoryId || ""}
              className="w-full p-3.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-sushi-red focus:border-transparent outline-none bg-white font-medium"
              required
            >
              <option value="" disabled>
                Selecione uma categoria...
              </option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="product-description"
              className="block text-sm font-bold text-gray-700"
            >
              Descrição / Ingredientes
            </label>
            <span className="text-xs text-gray-400">{description.length} caracteres</span>
          </div>
          <textarea
            id="product-description"
            name="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="Ex: 5 Sashimis, 10 Hots Filadélfia, 5 Joys com geleia..."
            className="w-full p-3.5 border border-gray-200 rounded-xl resize-none focus:ring-2 focus:ring-sushi-red focus:border-transparent outline-none text-sm"
          />
        </div>

        {/* --- DESTAQUE E BANNER --- */}
        <div className="grid grid-cols-1 gap-3 pt-1">
          <label
            htmlFor="isFeatured"
            className="flex items-start gap-3 p-4 bg-orange-50/80 rounded-xl border border-orange-100 transition-all hover:bg-orange-100/60 cursor-pointer select-none"
          >
            <input
              type="checkbox"
              id="isFeatured"
              name="isFeatured"
              defaultChecked={!!product?.isFeatured}
              className="mt-0.5 h-5 w-5 accent-orange-500 rounded cursor-pointer"
            />
            <div>
              <span className="text-sm font-bold text-gray-800 flex items-center gap-1.5">
                <Star size={15} className="text-orange-500 fill-orange-500" />
                Exibir em Os Mais Pedidos (Destaques)
              </span>
              <p className="text-xs text-gray-500 mt-0.5">
                Aparece na primeira aba do cardápio (até 6 produtos).
              </p>
            </div>
          </label>

          <label
            htmlFor="isBanner"
            className="flex items-start gap-3 p-4 bg-blue-50/80 rounded-xl border border-blue-100 transition-all hover:bg-blue-100/60 cursor-pointer select-none"
          >
            <input
              type="checkbox"
              id="isBanner"
              name="isBanner"
              defaultChecked={!!product?.isBanner}
              className="mt-0.5 h-5 w-5 accent-blue-600 rounded cursor-pointer"
            />
            <div>
              <span className="text-sm font-bold text-gray-800 flex items-center gap-1.5">
                <Flame size={15} className="text-blue-500 fill-blue-500" />
                Exibir como Banner Promocional no Topo
              </span>
              <p className="text-xs text-gray-500 mt-0.5">
                Destaca este produto em formato grande acima dos mais pedidos.
              </p>
            </div>
          </label>
        </div>
      </div>

      {/* --- AÇÕES --- */}
      <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2 border-t border-gray-100">
        <Link
          href="/admin/produtos"
          className="w-full sm:w-auto px-5 py-3.5 rounded-xl border border-gray-200 text-gray-600 font-bold hover:bg-gray-50 transition flex justify-center items-center gap-2 text-sm"
        >
          <ArrowLeft size={16} />
          Cancelar
        </Link>

        {!isNew && product && (
          <button
            type="button"
            disabled={isDeleting || isSaving}
            onClick={handleDelete}
            className="w-full sm:w-auto bg-red-50 text-red-600 border border-red-100 font-bold py-3.5 px-5 rounded-xl hover:bg-red-100 transition flex justify-center items-center gap-2 text-sm disabled:opacity-50"
          >
            {isDeleting ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Trash2 size={18} />
            )}
            {isDeleting ? "Excluindo..." : "Excluir"}
          </button>
        )}

        <button
          type="submit"
          disabled={isSaving || isDeleting}
          className="w-full bg-green-600 text-white font-bold py-3.5 px-6 rounded-xl hover:bg-green-700 transition flex justify-center items-center gap-2 flex-1 shadow-sm disabled:opacity-60"
        >
          {isSaving ? (
            <Loader2 size={20} className="animate-spin" />
          ) : (
            <Save size={20} />
          )}
          {isSaving
            ? "Salvando..."
            : isNew
              ? "Cadastrar Produto"
              : "Salvar Alterações"}
        </button>
      </div>
    </form>
  );
}
