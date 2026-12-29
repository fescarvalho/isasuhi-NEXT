import { ProductForm } from "@/components/product-form";
import { AdminNav } from "@/components/admin-nav";
import { getStoreStatus } from "@/app/actions";
import { prisma } from "@/lib/prisma";
import { sortCategories } from "@/utils/category-order";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const [isStoreOpen, rawCategories] = await Promise.all([
    getStoreStatus(),
    prisma.category.findMany({ orderBy: { order: "asc" } }),
  ]);

  const categories = sortCategories(rawCategories);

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
            Novo Produto
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Preencha os dados abaixo para adicionar um item ao cardápio.
          </p>
        </div>

        <ProductForm categories={categories} isNew={true} />
      </div>
    </div>
  );
}
