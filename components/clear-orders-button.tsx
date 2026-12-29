"use client";

import { useTransition } from "react";
import { Trash2, Loader2 } from "lucide-react";
import { clearAllOrders } from "@/app/actions";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export function ClearOrdersButton() {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleClear = () => {
    const confirmed = window.confirm(
      "ATENÇÃO: Isso vai apagar TODOS os pedidos e também o histórico de análises. Tem certeza que deseja zerar o sistema?",
    );
    if (!confirmed) return;

    startTransition(async () => {
      try {
        await clearAllOrders();
        toast.success("Todos os pedidos foram removidos.");
        router.refresh();
      } catch {
        toast.error("Não foi possível zerar os pedidos.");
      }
    });
  };

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={handleClear}
      className="flex items-center gap-2 bg-red-50 text-red-600 border-2 border-red-100 px-4 py-2 rounded-xl text-xs font-black hover:bg-red-600 hover:text-white transition-all uppercase tracking-widest shadow-sm disabled:opacity-60 cursor-pointer"
    >
      {isPending ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
      {isPending ? "Zerando..." : "Zerar Sistema"}
    </button>
  );
}
