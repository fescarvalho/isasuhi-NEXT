import { describe, it, expect } from "vitest";
import { sortCategories, getCategoryOrder } from "../category-order";

describe("utils/category-order", () => {
  it("ordena exatamente na sequência oficial do cardápio", () => {
    const shuffled = [
      { id: "11", name: "Sobremesas", order: 1 },
      { id: "7", name: "Uramaki", order: 2 },
      { id: "3", name: "Fritos", order: 3 },
      { id: "1", name: "Combos", order: 4 },
      { id: "10", name: "Adicionais", order: 5 },
      { id: "6", name: "Big Hot", order: 6 },
      { id: "2", name: "Edição especial do mês", order: 7 },
      { id: "9", name: "Sashimi", order: 8 },
      { id: "4", name: "Joy", order: 9 },
      { id: "8", name: "Hossomaki", order: 10 },
      { id: "5", name: "Temakis", order: 11 },
    ];

    const sortedNames = sortCategories(shuffled).map((c) => c.name);

    expect(sortedNames).toEqual([
      "Combos",
      "Edição especial do mês",
      "Fritos",
      "Joy",
      "Temakis",
      "Big Hot",
      "Uramaki",
      "Hossomaki",
      "Sashimi",
      "Adicionais",
      "Sobremesas",
    ]);
  });

  it("lida com variações de acento, plural e caixa", () => {
    expect(getCategoryOrder("edicao especial do mes")).toBe(2);
    expect(getCategoryOrder("Hot Rolls")).toBe(3);
    expect(getCategoryOrder("Joys Especiais (4 Unidades)")).toBe(4);
    expect(getCategoryOrder("Big Hots")).toBe(6);
    expect(getCategoryOrder("Uramakis")).toBe(7);
    expect(getCategoryOrder("Hossomakis")).toBe(8);
  });
});
