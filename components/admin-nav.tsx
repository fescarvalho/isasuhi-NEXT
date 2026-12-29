"use client";

import { useTransition } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  UtensilsCrossed,
  ClipboardList,
  LayoutDashboard,
  BarChart3,
  ExternalLink,
  Power,
  Loader2,
} from "lucide-react";
import { toggleStoreOpen } from "@/app/actions";
import { toast } from "sonner";

export function AdminNav({ isStoreOpen = true }: { isStoreOpen?: boolean }) {
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const handleToggleStore = () => {
    startTransition(async () => {
      try {
        await toggleStoreOpen();
        toast.success(
          isStoreOpen
            ? "Loja fechada! Novos pedidos estão pausados."
            : "Loja aberta! Pronta para receber pedidos.",
        );
      } catch {
        toast.error("Não foi possível alterar o status da loja.");
      }
    });
  };

  const navItems = [
    { href: "/admin", label: "Visão", icon: LayoutDashboard, active: pathname === "/admin" },
    {
      href: "/admin/produtos",
      label: "Produtos",
      icon: UtensilsCrossed,
      active: pathname.includes("/produtos") || pathname.includes("/product"),
    },
    {
      href: "/admin/pedidos",
      label: "Pedidos",
      icon: ClipboardList,
      active: pathname.includes("/pedidos"),
    },
    {
      href: "/admin/analises",
      label: "Análises",
      icon: BarChart3,
      active: pathname.includes("/analises"),
    },
  ];

  return (
    <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-200 px-3 sm:px-6 py-3 shadow-sm mb-5 w-full overflow-x-clip">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-stretch md:items-center gap-3">
        {/* LINHA SUPERIOR: LOGO + STATUS + VER LOJA (SEMPRE VISÍVEL NO MOBILE) */}
        <div className="flex items-center justify-between gap-2 min-w-0">
          <Link href="/admin" className="flex items-center gap-2 min-w-0 group">
            <div className="bg-sushi-black text-white p-2 rounded-xl group-hover:bg-sushi-red transition-colors shrink-0">
              <UtensilsCrossed size={16} />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-base sm:text-lg font-display text-gray-800 leading-none truncate">
                Painel Isa Sushi
              </h1>
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block mt-0.5">
                Administração
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* BOTÃO DE ABRIR/FECHAR */}
            <button
              type="button"
              disabled={isPending}
              onClick={handleToggleStore}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] font-black border transition-all cursor-pointer disabled:opacity-60 whitespace-nowrap ${
                isStoreOpen
                  ? "bg-green-100 text-green-700 border-green-200 hover:bg-red-100 hover:text-red-700 hover:border-red-200"
                  : "bg-red-100 text-red-700 border-red-200 hover:bg-green-100 hover:text-green-700 hover:border-green-200"
              }`}
              title="Clique para abrir ou fechar a loja"
            >
              {isPending ? (
                <Loader2 size={12} className="animate-spin" />
              ) : (
                <Power size={12} />
              )}
              <span>{isStoreOpen ? "ABERTA" : "FECHADA"}</span>
            </button>

            {/* VER LOJA NO MOBILE */}
            <Link
              href="/"
              target="_blank"
              className="md:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold bg-gray-100 text-gray-700 hover:bg-red-50 hover:text-sushi-red transition-colors whitespace-nowrap"
              title="Abrir cardápio da loja"
            >
              Loja <ExternalLink size={12} />
            </Link>
          </div>
        </div>

        {/* MENU EM GRADE FIXA (SEM SCROLL HORIZONTAL NO CELULAR) */}
        <div className="grid grid-cols-4 md:flex bg-gray-100 p-1 rounded-xl gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 px-2 sm:px-3.5 py-2 rounded-lg text-[11px] sm:text-sm font-bold transition-all min-w-0 ${
                  item.active
                    ? "bg-white shadow-sm text-sushi-red"
                    : "text-gray-500 hover:text-gray-800"
                }`}
              >
                <Icon size={16} className="shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* VER LOJA NO DESKTOP */}
        <Link
          href="/"
          target="_blank"
          className="hidden md:inline-flex text-sm text-gray-600 hover:text-sushi-red items-center gap-1.5 font-semibold px-3 py-2 rounded-xl bg-gray-50 hover:bg-red-50 transition-colors shrink-0"
        >
          Ver Loja <ExternalLink size={14} />
        </Link>
      </div>
    </nav>
  );
}
