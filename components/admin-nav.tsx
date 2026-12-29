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
    <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-200 px-4 sm:px-6 py-3.5 shadow-sm mb-6">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-3">
        {/* LOGO + STATUS DA LOJA */}
        <div className="w-full md:w-auto flex items-center justify-between md:justify-start gap-4">
          <Link href="/admin" className="flex items-center gap-2.5 group">
            <div className="bg-sushi-black text-white p-2 rounded-xl group-hover:bg-sushi-red transition-colors">
              <UtensilsCrossed size={18} />
            </div>
            <div>
              <h1 className="font-bold text-lg font-display text-gray-800 leading-none">
                Painel Isa Sushi
              </h1>
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                Administração
              </span>
            </div>
          </Link>

          {/* BOTÃO DE ABRIR/FECHAR */}
          <button
            type="button"
            disabled={isPending}
            onClick={handleToggleStore}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-black border transition-all cursor-pointer disabled:opacity-60 ${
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
            {isStoreOpen ? "LOJA ABERTA" : "LOJA FECHADA"}
          </button>
        </div>

        {/* MENU */}
        <div className="w-full md:w-auto flex bg-gray-100 p-1 rounded-xl overflow-x-auto no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-all ${
                  item.active
                    ? "bg-white shadow-sm text-sushi-red"
                    : "text-gray-500 hover:text-gray-800"
                }`}
              >
                <Icon size={16} /> {item.label}
              </Link>
            );
          })}
        </div>

        <Link
          href="/"
          target="_blank"
          className="hidden md:flex text-sm text-gray-500 hover:text-sushi-red items-center gap-1.5 font-semibold px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
        >
          Ver Loja <ExternalLink size={14} />
        </Link>
      </div>
    </nav>
  );
}
