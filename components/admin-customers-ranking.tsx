"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Award, ArrowDown, ArrowUp, ExternalLink } from "lucide-react";

export interface SerializableCustomerRankingItem {
  key: string;
  name: string;
  phone: string;
  formattedPhone: string;
  orderCount: number;
  totalSpent: number;
  averageTicket: number;
  lastOrderFormattedDesktop: string;
  lastOrderFormattedMobile: string;
}

type SortField = "totalSpent" | "averageTicket" | "orderCount";
type SortDirection = "desc" | "asc";

const formatMoney = (value: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value || 0);

const SORT_OPTIONS: { field: SortField; label: string; shortLabel: string }[] = [
  { field: "totalSpent", label: "Total Comprado", shortLabel: "Total" },
  { field: "averageTicket", label: "Valor Médio", shortLabel: "Valor Médio" },
  { field: "orderCount", label: "Nº de Pedidos", shortLabel: "Pedidos" },
];

export function AdminCustomersRanking({
  customers,
}: {
  customers: SerializableCustomerRankingItem[];
}) {
  const [sortField, setSortField] = useState<SortField>("totalSpent");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "desc" ? "asc" : "desc"));
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const sortedCustomers = useMemo(() => {
    const multiplier = sortDirection === "desc" ? -1 : 1;

    return [...customers].sort((a, b) => {
      const diff = (a[sortField] - b[sortField]) * multiplier;
      if (diff !== 0) return diff;

      // Critério de desempate consistente
      if (b.totalSpent !== a.totalSpent) return b.totalSpent - a.totalSpent;
      return b.orderCount - a.orderCount;
    });
  }, [customers, sortField, sortDirection]);

  const activeOptionLabel =
    SORT_OPTIONS.find((opt) => opt.field === sortField)?.label || "Total Comprado";

  return (
    <section className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
      {/* CABEÇALHO + CONTROLES DE ORDENAÇÃO */}
      <div className="p-5 sm:p-6 border-b border-gray-100 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-black text-gray-800 uppercase tracking-tight flex items-center gap-2">
              <Award className="text-sushi-red shrink-0" size={20} />
              Compras por Cliente
            </h3>
            <p className="text-xs text-gray-400 font-medium mt-0.5">
              Ordenado por <strong className="text-gray-600">{activeOptionLabel}</strong> (
              {sortDirection === "desc" ? "maior para menor" : "menor para maior"})
            </p>
          </div>
          <span className="self-start sm:self-auto text-xs font-black text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full uppercase">
            {customers.length} {customers.length === 1 ? "cliente" : "clientes"}
          </span>
        </div>

        {customers.length > 0 && (
          <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-2">
            <span className="hidden sm:inline text-[11px] font-black text-gray-400 uppercase tracking-wider mr-1">
              Ordenar por:
            </span>
            {SORT_OPTIONS.map((option) => {
              const isActive = sortField === option.field;
              const DirectionIcon = sortDirection === "desc" ? ArrowDown : ArrowUp;

              return (
                <button
                  key={option.field}
                  type="button"
                  onClick={() => handleSort(option.field)}
                  className={`flex items-center justify-center gap-1 px-2.5 sm:px-3.5 py-2 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                    isActive
                      ? "bg-sushi-red text-white border-sushi-red shadow-sm"
                      : "bg-gray-50 text-gray-600 border-gray-200 hover:border-sushi-red hover:text-sushi-red"
                  }`}
                >
                  <span className="sm:hidden truncate">{option.shortLabel}</span>
                  <span className="hidden sm:inline">{option.label}</span>
                  {isActive && <DirectionIcon size={13} className="shrink-0" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {sortedCustomers.length === 0 ? (
        <div className="p-12 text-center text-gray-400 font-semibold text-sm">
          Nenhum cliente encontrado neste período.
        </div>
      ) : (
        <>
          {/* CARDS NO MOBILE (ZERO SCROLL HORIZONTAL) */}
          <div className="md:hidden divide-y divide-gray-100">
            {sortedCustomers.map((customer, index) => (
              <div key={customer.key} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-gray-100 text-gray-600 font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {index + 1}º
                    </span>
                    <div className="min-w-0">
                      <p className="font-black text-gray-900 uppercase text-sm break-words">
                        {customer.name}
                      </p>
                      <p className="text-xs font-bold text-gray-400">
                        {customer.formattedPhone}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-black text-base shrink-0 ${
                      sortField === "totalSpent" ? "text-sushi-red" : "text-gray-900"
                    }`}
                  >
                    {formatMoney(customer.totalSpent)}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 bg-gray-50 p-2.5 rounded-xl text-center">
                  <div
                    className={
                      sortField === "orderCount"
                        ? "bg-red-50 rounded-lg py-0.5 ring-1 ring-sushi-red/20"
                        : ""
                    }
                  >
                    <span className="block text-[10px] font-bold text-gray-400 uppercase">
                      Pedidos
                    </span>
                    <span
                      className={`text-xs font-black ${
                        sortField === "orderCount" ? "text-sushi-red" : "text-gray-800"
                      }`}
                    >
                      {customer.orderCount}
                    </span>
                  </div>
                  <div
                    className={
                      sortField === "averageTicket"
                        ? "bg-red-50 rounded-lg py-0.5 ring-1 ring-sushi-red/20"
                        : ""
                    }
                  >
                    <span className="block text-[10px] font-bold text-gray-400 uppercase">
                      Média
                    </span>
                    <span
                      className={`text-xs font-black ${
                        sortField === "averageTicket" ? "text-sushi-red" : "text-gray-800"
                      }`}
                    >
                      {formatMoney(customer.averageTicket)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-gray-400 uppercase">
                      Último
                    </span>
                    <span className="text-xs font-bold text-gray-700">
                      {customer.lastOrderFormattedMobile}
                    </span>
                  </div>
                </div>

                <Link
                  href={`/admin/pedidos?nome=${encodeURIComponent(customer.phone || customer.name)}`}
                  className="w-full py-2.5 rounded-xl bg-gray-100 hover:bg-red-50 text-gray-700 hover:text-sushi-red text-xs font-black uppercase flex items-center justify-center gap-1.5 transition-colors"
                >
                  Ver pedidos deste cliente <ExternalLink size={13} />
                </Link>
              </div>
            ))}
          </div>

          {/* TABELA NO DESKTOP */}
          <div className="hidden md:block">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">
                  <th className="py-3.5 px-6">#</th>
                  <th className="py-3.5 px-4">Cliente</th>
                  <th className="py-3.5 px-4 text-center">
                    <button
                      type="button"
                      onClick={() => handleSort("orderCount")}
                      className={`inline-flex items-center gap-1 uppercase cursor-pointer hover:text-sushi-red transition-colors ${
                        sortField === "orderCount" ? "text-sushi-red" : ""
                      }`}
                    >
                      Pedidos
                      {sortField === "orderCount" &&
                        (sortDirection === "desc" ? (
                          <ArrowDown size={12} />
                        ) : (
                          <ArrowUp size={12} />
                        ))}
                    </button>
                  </th>
                  <th className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort("averageTicket")}
                      className={`inline-flex items-center gap-1 uppercase cursor-pointer hover:text-sushi-red transition-colors ${
                        sortField === "averageTicket" ? "text-sushi-red" : ""
                      }`}
                    >
                      Valor Médio
                      {sortField === "averageTicket" &&
                        (sortDirection === "desc" ? (
                          <ArrowDown size={12} />
                        ) : (
                          <ArrowUp size={12} />
                        ))}
                    </button>
                  </th>
                  <th className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort("totalSpent")}
                      className={`inline-flex items-center gap-1 uppercase cursor-pointer hover:text-sushi-red transition-colors ${
                        sortField === "totalSpent" ? "text-sushi-red" : ""
                      }`}
                    >
                      Total Comprado
                      {sortField === "totalSpent" &&
                        (sortDirection === "desc" ? (
                          <ArrowDown size={12} />
                        ) : (
                          <ArrowUp size={12} />
                        ))}
                    </button>
                  </th>
                  <th className="py-3.5 px-4 text-center">Último Pedido</th>
                  <th className="py-3.5 px-6 text-right">Conferir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {sortedCustomers.map((customer, index) => (
                  <tr
                    key={customer.key}
                    className="hover:bg-gray-50/80 transition-colors"
                  >
                    <td className="py-4 px-6 font-black text-gray-400">
                      {index + 1}º
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-black text-gray-900 uppercase">
                        {customer.name}
                      </p>
                      <p className="text-xs font-bold text-gray-400">
                        {customer.formattedPhone}
                      </p>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span
                        className={`inline-flex items-center justify-center min-w-[2rem] px-2.5 py-1 rounded-lg font-black text-xs ${
                          sortField === "orderCount"
                            ? "bg-red-50 text-sushi-red ring-1 ring-sushi-red/20"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {customer.orderCount}
                      </span>
                    </td>
                    <td
                      className={`py-4 px-4 text-right ${
                        sortField === "averageTicket"
                          ? "font-black text-sushi-red text-base"
                          : "font-bold text-gray-500"
                      }`}
                    >
                      {formatMoney(customer.averageTicket)}
                    </td>
                    <td
                      className={`py-4 px-4 text-right ${
                        sortField === "totalSpent"
                          ? "font-black text-sushi-red text-base"
                          : "font-bold text-gray-800"
                      }`}
                    >
                      {formatMoney(customer.totalSpent)}
                    </td>
                    <td className="py-4 px-4 text-center text-xs font-bold text-gray-500">
                      {customer.lastOrderFormattedDesktop}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <Link
                        href={`/admin/pedidos?nome=${encodeURIComponent(customer.phone || customer.name)}`}
                        className="inline-flex items-center gap-1.5 text-xs font-black uppercase text-gray-600 hover:text-sushi-red transition-colors"
                      >
                        Ver pedidos <ExternalLink size={13} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
