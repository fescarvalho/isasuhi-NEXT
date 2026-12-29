import { normalizePhone, formatPhone } from "./phone";

export interface AnalyticsOrderItemInput {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

export interface AnalyticsOrderInput {
  id: string;
  customerName: string;
  customerPhone: string;
  total: number;
  paymentMethod: string;
  status: string;
  createdAt: Date | string;
  items: AnalyticsOrderItemInput[];
}

export interface PaymentBreakdownItem {
  method: string;
  count: number;
  total: number;
  percentage: number;
}

export interface ProductRankingItem {
  name: string;
  quantity: number;
  revenue: number;
  percentageOfRevenue: number;
}

export interface CustomerRankingItem {
  key: string;
  name: string;
  phone: string;
  formattedPhone: string;
  orderCount: number;
  totalSpent: number;
  averageTicket: number;
  lastOrderAt: Date;
}

export interface OrderAnalyticsResult {
  summary: {
    totalRevenue: number;
    totalOrders: number;
    deliveredOrders: number;
    inProgressOrders: number;
    canceledOrders: number;
    averageTicket: number;
    uniqueCustomers: number;
    totalItemsSold: number;
  };
  paymentBreakdown: PaymentBreakdownItem[];
  topProducts: ProductRankingItem[];
  topCustomers: CustomerRankingItem[];
}

export function computeOrderAnalytics(orders: AnalyticsOrderInput[]): OrderAnalyticsResult {
  const validOrders = orders.filter((o) => o.status !== "CANCELADO");
  const canceledOrders = orders.length - validOrders.length;

  let totalRevenue = 0;
  let deliveredOrders = 0;
  let totalItemsSold = 0;

  const paymentMap = new Map<string, { count: number; total: number }>();
  const productMap = new Map<string, { name: string; quantity: number; revenue: number }>();
  const customerMap = new Map<
    string,
    {
      name: string;
      phone: string;
      orderCount: number;
      totalSpent: number;
      lastOrderAt: Date;
    }
  >();

  let totalItemsRevenue = 0;

  for (const order of validOrders) {
    const orderTotal = Number(order.total) || 0;
    const orderDate = new Date(order.createdAt);

    totalRevenue += orderTotal;
    if (order.status === "ENTREGUE" || order.status === "CONCLUIDO") {
      deliveredOrders += 1;
    }

    // Conferência por forma de pagamento
    const method = (order.paymentMethod || "Não informado").trim();
    const prevPay = paymentMap.get(method) || { count: 0, total: 0 };
    paymentMap.set(method, {
      count: prevPay.count + 1,
      total: prevPay.total + orderTotal,
    });

    // Ranking de produtos
    for (const item of order.items) {
      const qty = Number(item.quantity) || 0;
      const itemRevenue = (Number(item.price) || 0) * qty;
      totalItemsSold += qty;
      totalItemsRevenue += itemRevenue;

      const productKey = item.name.trim().toLowerCase();
      const prevProd = productMap.get(productKey) || {
        name: item.name.trim(),
        quantity: 0,
        revenue: 0,
      };
      productMap.set(productKey, {
        name: prevProd.name,
        quantity: prevProd.quantity + qty,
        revenue: prevProd.revenue + itemRevenue,
      });
    }

    // Ranking de clientes (agrupado por telefone normalizado, fallback para nome)
    const normalized = normalizePhone(order.customerPhone || "");
    const customerKey = normalized || `name:${order.customerName.trim().toLowerCase()}`;
    const existingCustomer = customerMap.get(customerKey);

    if (!existingCustomer) {
      customerMap.set(customerKey, {
        name: order.customerName.trim() || "Cliente sem nome",
        phone: normalized || order.customerPhone,
        orderCount: 1,
        totalSpent: orderTotal,
        lastOrderAt: orderDate,
      });
    } else {
      const isNewer = orderDate.getTime() >= existingCustomer.lastOrderAt.getTime();
      customerMap.set(customerKey, {
        name: isNewer && order.customerName.trim() ? order.customerName.trim() : existingCustomer.name,
        phone: normalized || existingCustomer.phone,
        orderCount: existingCustomer.orderCount + 1,
        totalSpent: existingCustomer.totalSpent + orderTotal,
        lastOrderAt: isNewer ? orderDate : existingCustomer.lastOrderAt,
      });
    }
  }

  const totalOrders = validOrders.length;
  const averageTicket = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  const paymentBreakdown: PaymentBreakdownItem[] = Array.from(paymentMap.entries())
    .map(([method, data]) => ({
      method,
      count: data.count,
      total: data.total,
      percentage: totalRevenue > 0 ? (data.total / totalRevenue) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total);

  const topProducts: ProductRankingItem[] = Array.from(productMap.values())
    .map((p) => ({
      name: p.name,
      quantity: p.quantity,
      revenue: p.revenue,
      percentageOfRevenue: totalItemsRevenue > 0 ? (p.revenue / totalItemsRevenue) * 100 : 0,
    }))
    .sort((a, b) => b.quantity - a.quantity || b.revenue - a.revenue);

  const topCustomers: CustomerRankingItem[] = Array.from(customerMap.entries())
    .map(([key, c]) => ({
      key,
      name: c.name,
      phone: c.phone,
      formattedPhone: formatPhone(c.phone) || c.phone || "Sem telefone",
      orderCount: c.orderCount,
      totalSpent: c.totalSpent,
      averageTicket: c.orderCount > 0 ? c.totalSpent / c.orderCount : 0,
      lastOrderAt: c.lastOrderAt,
    }))
    .sort((a, b) => b.totalSpent - a.totalSpent || b.orderCount - a.orderCount);

  return {
    summary: {
      totalRevenue,
      totalOrders,
      deliveredOrders,
      inProgressOrders: totalOrders - deliveredOrders,
      canceledOrders,
      averageTicket,
      uniqueCustomers: topCustomers.length,
      totalItemsSold,
    },
    paymentBreakdown,
    topProducts,
    topCustomers,
  };
}
