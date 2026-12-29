/**
 * Ordem oficial das categorias do cardápio da Isa Sushi.
 * Mantém Combos e Edição especial do mês em destaque no início.
 */
export const OFFICIAL_CATEGORY_ORDER = [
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
] as const;

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

const CATEGORY_RULES: { order: number; match: (normalizedName: string) => boolean }[] = [
  { order: 1, match: (n) => n.includes("combo") },
  {
    order: 2,
    match: (n) => n.includes("edicao especial") || n.includes("especial do mes"),
  },
  { order: 6, match: (n) => n.includes("big hot") || n.includes("bighot") },
  { order: 3, match: (n) => n.includes("frito") || n.includes("hot roll") },
  { order: 4, match: (n) => n.includes("joy") },
  { order: 5, match: (n) => n.includes("temaki") },
  { order: 7, match: (n) => n.includes("uramaki") },
  { order: 8, match: (n) => n.includes("hossomaki") },
  { order: 9, match: (n) => n.includes("sashimi") },
  { order: 10, match: (n) => n.includes("adicion") },
  { order: 11, match: (n) => n.includes("sobremes") },
];

export function getCategoryOrder(name: string, fallbackOrder = 999): number {
  const normalized = normalizeText(name);

  for (const rule of CATEGORY_RULES) {
    if (rule.match(normalized)) {
      return rule.order;
    }
  }

  return fallbackOrder > 0 ? 100 + fallbackOrder : 999;
}

export function sortCategories<T extends { name: string; order?: number | null }>(
  categories: T[],
): T[] {
  return [...categories].sort((a, b) => {
    const rankA = getCategoryOrder(a.name, a.order ?? 999);
    const rankB = getCategoryOrder(b.name, b.order ?? 999);

    if (rankA !== rankB) {
      return rankA - rankB;
    }

    const dbOrderA = a.order ?? 999;
    const dbOrderB = b.order ?? 999;
    if (dbOrderA !== dbOrderB) {
      return dbOrderA - dbOrderB;
    }

    return a.name.localeCompare(b.name, "pt-BR");
  });
}
