import { prisma } from "@/lib/prisma";
import { AdminNav } from "@/components/admin-nav";
import { AdminCustomersRanking } from "@/components/admin-customers-ranking";
import { getStoreStatus } from "@/app/actions";
import { computeOrderAnalytics } from "@/utils/analytics";
import { formatInTimeZone, toZonedTime } from "date-fns-tz";
import { ptBR } from "date-fns/locale";
import Link from "next/link";
import {
  BarChart3,
  CalendarRange,
  DollarSign,
  ShoppingBag,
  Users,
  Receipt,
  CreditCard,
  Package,
  CheckCircle2,
  Clock,
} from "lucide-react";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{
    dataInicio?: string;
    dataFim?: string;
    somenteEntregues?: string;
  }>;
}

const formatMoney = (value: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value || 0);

function toDateInputValue(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default async function AdminAnalisesPage({ searchParams }: PageProps) {
  const isStoreOpen = await getStoreStatus();
  const { dataInicio, dataFim, somenteEntregues } = await searchParams;
  const onlyDelivered = somenteEntregues === "1";

  const nowSp = toZonedTime(new Date(), "America/Sao_Paulo");
  const todayStr = toDateInputValue(nowSp);

  const sevenDaysAgo = new Date(nowSp);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  const sevenDaysAgoStr = toDateInputValue(sevenDaysAgo);

  const firstDayOfMonthStr = `${nowSp.getFullYear()}-${String(nowSp.getMonth() + 1).padStart(2, "0")}-01`;

  const where: Record<string, unknown> = {};

  if (dataInicio || dataFim) {
    const createdAtFilter: { gte?: Date; lte?: Date } = {};
    if (dataInicio) {
      createdAtFilter.gte = new Date(`${dataInicio}T00:00:00-03:00`);
    }
    if (dataFim) {
      createdAtFilter.lte = new Date(`${dataFim}T23:59:59-03:00`);
    }
    where.createdAt = createdAtFilter;
  }

  if (onlyDelivered) {
    where.status = { in: ["ENTREGUE", "CONCLUIDO"] };
  }

  const orders = await prisma.order.findMany({
    where,
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  const analytics = computeOrderAnalytics(orders);
  const { summary, paymentBreakdown, topProducts, topCustomers } = analytics;
  const maxProductQty = topProducts[0]?.quantity || 1;

  const serializableCustomers = topCustomers.map((customer) => ({
    key: customer.key,
    name: customer.name,
    phone: customer.phone,
    formattedPhone: customer.formattedPhone,
    orderCount: customer.orderCount,
    totalSpent: customer.totalSpent,
    averageTicket: customer.averageTicket,
    lastOrderFormattedDesktop: formatInTimeZone(
      customer.lastOrderAt,
      "America/Sao_Paulo",
      "dd/MM/yyyy 'às' HH:mm",
      { locale: ptBR },
    ),
    lastOrderFormattedMobile: formatInTimeZone(
      customer.lastOrderAt,
      "America/Sao_Paulo",
      "dd/MM/yy",
      { locale: ptBR },
    ),
  }));

  const buildPresetHref = (start?: string, end?: string) => {
    const params = new URLSearchParams();
    if (start) params.set("dataInicio", start);
    if (end) params.set("dataFim", end);
    if (onlyDelivered) params.set("somenteEntregues", "1");
    const qs = params.toString();
    return qs ? `/admin/analises?${qs}` : "/admin/analises";
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-16 overflow-x-hidden">
      <AdminNav isStoreOpen={isStoreOpen} />

      <div className="px-4 sm:px-6 py-4 sm:py-6 max-w-6xl mx-auto space-y-6 sm:space-y-8">
        {/* CABEÇALHO */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="min-w-0">
            <h2 className="text-2xl sm:text-3xl font-black text-gray-800 uppercase tracking-tighter italic flex items-center gap-2.5">
              <BarChart3 className="text-sushi-red shrink-0" size={26} />
              <span>Análises e Conferência</span>
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1">
              Acompanhe faturamento, fechamento por pagamento, produtos mais vendidos e compras por cliente
            </p>
          </div>

          {/* ATALHOS DE PERÍODO */}
          <div className="w-full md:w-auto grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
            <Link
              href={buildPresetHref(todayStr, todayStr)}
              className={`text-center px-3.5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider border transition-all ${
                dataInicio === todayStr && dataFim === todayStr
                  ? "bg-sushi-red text-white border-sushi-red shadow-sm"
                  : "bg-white text-gray-600 border-gray-200 hover:border-sushi-red"
              }`}
            >
              Hoje
            </Link>
            <Link
              href={buildPresetHref(sevenDaysAgoStr, todayStr)}
              className={`text-center px-3.5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider border transition-all ${
                dataInicio === sevenDaysAgoStr && dataFim === todayStr
                  ? "bg-sushi-red text-white border-sushi-red shadow-sm"
                  : "bg-white text-gray-600 border-gray-200 hover:border-sushi-red"
              }`}
            >
              7 dias
            </Link>
            <Link
              href={buildPresetHref(firstDayOfMonthStr, todayStr)}
              className={`text-center px-3.5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider border transition-all ${
                dataInicio === firstDayOfMonthStr && dataFim === todayStr
                  ? "bg-sushi-red text-white border-sushi-red shadow-sm"
                  : "bg-white text-gray-600 border-gray-200 hover:border-sushi-red"
              }`}
            >
              Este mês
            </Link>
            <Link
              href={buildPresetHref()}
              className={`text-center px-3.5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider border transition-all ${
                !dataInicio && !dataFim
                  ? "bg-gray-900 text-white border-gray-900 shadow-sm"
                  : "bg-white text-gray-600 border-gray-200 hover:border-gray-900"
              }`}
            >
              Todo período
            </Link>
          </div>
        </div>

        {/* FILTROS DETALHADOS */}
        <form className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 items-end">
          <div className="w-full md:flex-1">
            <label className="text-[10px] font-black text-gray-400 mb-2 block uppercase tracking-widest ml-1">
              De (Início)
            </label>
            <div className="relative">
              <CalendarRange
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="date"
                name="dataInicio"
                defaultValue={dataInicio}
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border-2 border-transparent focus:border-sushi-red rounded-2xl outline-none text-black font-bold transition-all uppercase"
              />
            </div>
          </div>

          <div className="w-full md:flex-1">
            <label className="text-[10px] font-black text-gray-400 mb-2 block uppercase tracking-widest ml-1">
              Até (Fim)
            </label>
            <div className="relative">
              <CalendarRange
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="date"
                name="dataFim"
                defaultValue={dataFim}
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border-2 border-transparent focus:border-sushi-red rounded-2xl outline-none text-black font-bold transition-all uppercase"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 px-4 py-3.5 bg-gray-50 rounded-2xl cursor-pointer select-none w-full md:w-auto">
            <input
              type="checkbox"
              name="somenteEntregues"
              value="1"
              defaultChecked={onlyDelivered}
              className="w-4 h-4 accent-sushi-red rounded"
            />
            <span className="text-xs font-black text-gray-700 uppercase tracking-wider">
              Somente entregues
            </span>
          </label>

          <button
            type="submit"
            className="w-full md:w-auto bg-sushi-red text-white px-8 py-3.5 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-red-700 transition-all shadow-lg shadow-red-100"
          >
            Aplicar
          </button>

          {(dataInicio || dataFim || onlyDelivered) && (
            <Link
              href="/admin/analises"
              className="w-full md:w-auto text-center text-xs font-bold text-gray-400 hover:text-red-500 py-3 underline"
            >
              Limpar
            </Link>
          )}
        </form>

        {/* KPIs PRINCIPAIS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest">
                Faturamento
              </span>
              <div className="p-2.5 rounded-xl bg-green-50 text-green-600">
                <DollarSign size={20} />
              </div>
            </div>
            <p className="text-2xl font-black text-gray-900 tracking-tight">
              {formatMoney(summary.totalRevenue)}
            </p>
            <p className="text-xs text-gray-400 font-semibold mt-1">
              {summary.totalItemsSold} itens vendidos
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest">
                Pedidos
              </span>
              <div className="p-2.5 rounded-xl bg-red-50 text-sushi-red">
                <ShoppingBag size={20} />
              </div>
            </div>
            <p className="text-2xl font-black text-gray-900 tracking-tight">
              {summary.totalOrders}
            </p>
            <div className="flex items-center gap-3 text-xs font-semibold mt-1">
              <span className="text-green-600 flex items-center gap-1">
                <CheckCircle2 size={13} /> {summary.deliveredOrders} entregues
              </span>
              {summary.inProgressOrders > 0 && (
                <span className="text-amber-600 flex items-center gap-1">
                  <Clock size={13} /> {summary.inProgressOrders} abertos
                </span>
              )}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest">
                Ticket Médio
              </span>
              <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
                <Receipt size={20} />
              </div>
            </div>
            <p className="text-2xl font-black text-gray-900 tracking-tight">
              {formatMoney(summary.averageTicket)}
            </p>
            <p className="text-xs text-gray-400 font-semibold mt-1">
              Média por pedido
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest">
                Clientes Únicos
              </span>
              <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
                <Users size={20} />
              </div>
            </div>
            <p className="text-2xl font-black text-gray-900 tracking-tight">
              {summary.uniqueCustomers}
            </p>
            <p className="text-xs text-gray-400 font-semibold mt-1">
              Identificados pelo WhatsApp
            </p>
          </div>
        </div>

        {/* CONFERÊNCIA POR PAGAMENTO + PRODUTOS MAIS VENDIDOS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* CONFERÊNCIA DE CAIXA */}
          <section className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-black text-gray-800 uppercase tracking-tight flex items-center gap-2">
                <CreditCard className="text-sushi-red" size={20} />
                Conferência por Pagamento
              </h3>
              <span className="text-xs font-bold text-gray-400 uppercase">
                Fechamento
              </span>
            </div>

            {paymentBreakdown.length === 0 ? (
              <p className="text-sm text-gray-400 font-medium py-10 text-center">
                Nenhum pedido encontrado neste período.
              </p>
            ) : (
              <div className="space-y-4">
                {paymentBreakdown.map((item) => (
                  <div
                    key={item.method}
                    className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-2"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="font-black text-gray-900 uppercase text-sm">
                          {item.method}
                        </span>
                        <span className="ml-2 text-xs font-bold text-gray-400">
                          ({item.count} {item.count === 1 ? "pedido" : "pedidos"})
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="font-black text-gray-900 text-base">
                          {formatMoney(item.total)}
                        </span>
                        <span className="ml-2 text-xs font-bold text-sushi-red">
                          {item.percentage.toFixed(0)}%
                        </span>
                      </div>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-sushi-red rounded-full"
                        style={{ width: `${Math.min(100, item.percentage)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* PRODUTOS MAIS VENDIDOS */}
          <section className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-black text-gray-800 uppercase tracking-tight flex items-center gap-2">
                <Package className="text-sushi-red" size={20} />
                Produtos Mais Vendidos
              </h3>
              <span className="text-xs font-bold text-gray-400 uppercase">
                {topProducts.length} {topProducts.length === 1 ? "item" : "itens"}
              </span>
            </div>

            {topProducts.length === 0 ? (
              <p className="text-sm text-gray-400 font-medium py-10 text-center">
                Nenhum produto vendido neste período.
              </p>
            ) : (
              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {topProducts.map((product, index) => (
                  <div
                    key={product.name}
                    className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${
                            index === 0
                              ? "bg-amber-400 text-amber-950"
                              : index === 1
                                ? "bg-gray-300 text-gray-800"
                                : index === 2
                                  ? "bg-orange-200 text-orange-900"
                                  : "bg-white border border-gray-200 text-gray-500"
                          }`}
                        >
                          {index + 1}º
                        </span>
                        <span className="font-black text-gray-800 text-sm uppercase truncate">
                          {product.name}
                        </span>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="inline-block bg-gray-900 text-white text-xs font-black px-2.5 py-0.5 rounded-lg">
                          {product.quantity}x
                        </span>
                        <p className="text-xs font-bold text-gray-500 mt-0.5">
                          {formatMoney(product.revenue)}
                        </p>
                      </div>
                    </div>

                    <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gray-900 rounded-full"
                        style={{
                          width: `${Math.max(4, (product.quantity / maxProductQty) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* RANKING E CONFERÊNCIA DE CLIENTES */}
        <AdminCustomersRanking customers={serializableCustomers} />
      </div>
    </div>
  );
}
