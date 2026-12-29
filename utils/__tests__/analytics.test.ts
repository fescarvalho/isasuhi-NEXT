import { describe, it, expect } from "vitest";
import { computeOrderAnalytics, type AnalyticsOrderInput } from "../analytics";

describe("utils/analytics", () => {
  it("calcula faturamento, pagamento, produtos mais vendidos e clientes agrupados por telefone", () => {
    const orders: AnalyticsOrderInput[] = [
      {
        id: "ord_1",
        customerName: "Maria Silva",
        customerPhone: "(22) 99999-1111",
        total: 83,
        paymentMethod: "PIX",
        status: "ENTREGUE",
        createdAt: "2026-12-18T19:00:00-03:00",
        items: [
          { productId: "p1", name: "Combo Salmão", quantity: 1, price: 60 },
          { productId: "p2", name: "Hot Roll", quantity: 1, price: 20 },
        ],
      },
      {
        id: "ord_2",
        customerName: "Maria S.",
        customerPhone: "22999991111",
        total: 43,
        paymentMethod: "PIX",
        status: "PEDIDO_REALIZADO",
        createdAt: "2026-12-25T20:00:00-03:00",
        items: [{ productId: "p2", name: "Hot Roll", quantity: 2, price: 20 }],
      },
      {
        id: "ord_3",
        customerName: "João",
        customerPhone: "22988882222",
        total: 63,
        paymentMethod: "Dinheiro",
        status: "ENTREGUE",
        createdAt: "2026-12-25T21:00:00-03:00",
        items: [{ productId: "p1", name: "Combo Salmão", quantity: 1, price: 60 }],
      },
      {
        id: "ord_4",
        customerName: "Cancelado",
        customerPhone: "22977773333",
        total: 100,
        paymentMethod: "Cartão",
        status: "CANCELADO",
        createdAt: "2026-12-25T21:30:00-03:00",
        items: [{ productId: "p1", name: "Combo Salmão", quantity: 2, price: 50 }],
      },
    ];

    const result = computeOrderAnalytics(orders);

    expect(result.summary.totalRevenue).toBe(189);
    expect(result.summary.totalOrders).toBe(3);
    expect(result.summary.deliveredOrders).toBe(2);
    expect(result.summary.inProgressOrders).toBe(1);
    expect(result.summary.canceledOrders).toBe(1);
    expect(result.summary.uniqueCustomers).toBe(2);
    expect(result.summary.totalItemsSold).toBe(5);
    expect(result.summary.averageTicket).toBe(63);

    // Conferência por forma de pagamento
    expect(result.paymentBreakdown[0]).toMatchObject({
      method: "PIX",
      count: 2,
      total: 126,
    });
    expect(result.paymentBreakdown[1]).toMatchObject({
      method: "Dinheiro",
      count: 1,
      total: 63,
    });

    // Produtos mais vendidos (Hot Roll: 3x, Combo Salmão: 2x)
    expect(result.topProducts[0]).toMatchObject({
      name: "Hot Roll",
      quantity: 3,
      revenue: 60,
    });
    expect(result.topProducts[1]).toMatchObject({
      name: "Combo Salmão",
      quantity: 2,
      revenue: 120,
    });

    // Clientes agrupados por telefone normalizado
    expect(result.topCustomers[0]).toMatchObject({
      name: "Maria S.",
      formattedPhone: "(22) 99999-1111",
      orderCount: 2,
      totalSpent: 126,
      averageTicket: 63,
    });
    expect(result.topCustomers[1]).toMatchObject({
      name: "João",
      orderCount: 1,
      totalSpent: 63,
    });
  });
});
