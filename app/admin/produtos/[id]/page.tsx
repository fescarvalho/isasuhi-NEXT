import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/product-form";
import { AdminNav } from "@/components/admin-nav";
import { getStoreStatus } from "@/app/actions";
import { notFound } from "next/navigation";
import { sortCategories } from "@/utils/category-order";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({ params }: Props) {
  const { id } = await params;

  const [isStoreOpen, rawProduct, rawCategories] = await Promise.all([
    getStoreStatus(),
    prisma.product.findUnique({ where: { id } }),
    prisma.category.findMany({ orderBy: { order: "asc" } }),
  ]);

  if (!rawProduct) return notFound();

  const categories = sortCategories(rawCategories);

  const product = {
    ...rawProduct,
    price: Number(rawProduct.price),
    description: rawProduct.description || "",
    imageUrl: rawProduct.imageUrl || null,
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12 overflow-x-hidden">
      <AdminNav isStoreOpen={isStoreOpen} />

      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        <div className="mb-6">
          <Link
            href="/admin/produtos"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-sushi-red mb-2 transition-colors"
          >
            <ArrowLeft size={16} /> Voltar para o Cardápio
          </Link>
          <h1 className="text-3xl font-bold text-gray-800 font-display">
            Editar Produto
          </h1>
          <p className="text-sm text-gray-500 mt-0.5 truncate">
            Editando <strong className="text-gray-700">{product.name}</strong>
          </p>
        </div>

        <ProductForm
          key={product.id}
          product={product}
          categories={categories}
          isNew={false}
        />
      </div>
    </div>
  );
}
