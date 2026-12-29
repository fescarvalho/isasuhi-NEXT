"use client";

import { useState, useTransition } from "react";
import { updateOrderStatus } from "@/app/actions";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const STATUS_OPTIONS = [
  { value: "PENDENTE", label: "Pendente" },
  { value: "PEDIDO_REALIZADO", label: "Realizado" },
  { value: "SAIU_PARA_ENTREGA", label: "Saiu para Entrega" },
  { value: "ENTREGUE", label: "Entregue" },
  { value: "CANCELADO", label: "Cancelado" },
] as const;

function getStatusStyles(status: string) {
  switch (status) {
    case "ENTREGUE":
    case "CONCLUIDO":
      return "bg-green-100 text-green-800 border-green-200";
    case "SAIU_PARA_ENTREGA":
      return "bg-blue-100 text-blue-800 border-blue-200";
    case "CANCELADO":
      return "bg-red-100 text-red-700 border-red-200";
    case "PEDIDO_REALIZADO":
      return "bg-amber-100 text-amber-800 border-amber-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
}

export function StatusDropdown({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: string;
}) {
  const [status, setStatus] = useState(currentStatus);
  const [isPending, startTransition] = useTransition();

  const handleChange = (newStatus: string) => {
    const previous = status;
    setStatus(newStatus);

    startTransition(async () => {
      try {
        await updateOrderStatus(orderId, newStatus);
        const label =
          STATUS_OPTIONS.find((opt) => opt.value === newStatus)?.label || newStatus;
        toast.success(`Status alterado para "${label}"`);
      } catch {
        setStatus(previous);
        toast.error("Não foi possível atualizar o status do pedido.");
      }
    });
  };

  return (
    <div className="inline-flex items-center gap-2">
      {isPending && <Loader2 size={14} className="animate-spin text-gray-400" />}
      <select
        value={status}
        disabled={isPending}
        onChange={(e) => handleChange(e.target.value)}
        aria-label="Status do pedido"
        className={`px-3.5 py-2 rounded-xl text-xs font-black uppercase border outline-none cursor-pointer transition-colors disabled:opacity-60 ${getStatusStyles(status)}`}
      >
        {STATUS_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-white text-gray-800">
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
