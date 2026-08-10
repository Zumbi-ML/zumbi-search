import type { Article } from "./types";
import { CATEGORIES, type CategoryKey } from "./categories";

/**
 * Camada de busca — a "costura" para o backend.
 *
 * Hoje roda 100% no cliente sobre MOCK_ARTICLES. Quando o BFF existir, troque
 * `termMatch` + `computeFacets` + `applyFilters` por uma chamada a
 * `GET /api/search` que devolve { total, hits, facets }. Os tipos abaixo já são
 * o formato-alvo dessa resposta.
 */

export type Period = "all" | "2020" | "old" | "none";
export type Sort = "rel" | "date";

export interface Filters {
  period: Period;
  sources: string[];
  entities: string[]; // chaves "category::name"
  sort: Sort;
}

export const emptyFilters = (): Filters => ({
  period: "all",
  sources: [],
  entities: [],
  sort: "rel",
});

export const entityKey = (category: CategoryKey, name: string) =>
  `${category}::${name}`;

export interface FacetValue {
  value: string;
  count: number;
}

export interface Facets {
  period: { all: number; y2020: number; old: number; none: number };
  sources: FacetValue[];
  categories: { key: CategoryKey; label: string; values: FacetValue[] }[];
}

const year = (a: Article): number | null =>
  a.publishedTime ? Number(a.publishedTime.slice(0, 4)) : null;

// Filtra pelo termo de busca (título + conteúdo + nomes de entidade).
export function termMatch(all: Article[], q: string): Article[] {
  const t = q.trim().toLowerCase();
  if (!t) return all;
  return all.filter((a) => {
    const hay = `${a.title} ${a.content} ${a.entities
      .map((e) => e.name)
      .join(" ")}`.toLowerCase();
    return hay.includes(t);
  });
}

// Facetas calculadas sobre o conjunto que casou com o termo (como no matscholar).
export function computeFacets(rows: Article[]): Facets {
  const y2020 = rows.filter((a) => (year(a) ?? -1) >= 2020).length;
  const old = rows.filter((a) => year(a) !== null && (year(a) as number) < 2020)
    .length;
  const none = rows.filter((a) => year(a) === null).length;

  const byName = (a: FacetValue, b: FacetValue) =>
    a.value.localeCompare(b.value, "pt", { sensitivity: "base" });

  const srcMap = new Map<string, number>();
  rows.forEach((a) => srcMap.set(a.siteName, (srcMap.get(a.siteName) ?? 0) + 1));
  const sources = [...srcMap.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort(byName);

  const categories = CATEGORIES.map((c) => {
    const m = new Map<string, number>();
    rows.forEach((a) =>
      a.entities
        .filter((e) => e.category === c.key)
        .forEach((e) => m.set(e.name, (m.get(e.name) ?? 0) + 1)),
    );
    const values = [...m.entries()]
      .map(([value, count]) => ({ value, count }))
      .sort(byName);
    return { key: c.key, label: c.label, values };
  }).filter((c) => c.values.length > 0);

  return { period: { all: rows.length, y2020, old, none }, sources, categories };
}

// Aplica período + fontes + entidades selecionadas e ordena.
// Regra de faceta: OR dentro de uma categoria, AND entre categorias.
export function applyFilters(rows: Article[], f: Filters): Article[] {
  const selByCat = new Map<string, string[]>();
  for (const key of f.entities) {
    const sep = key.indexOf("::");
    const cat = key.slice(0, sep);
    const name = key.slice(sep + 2);
    selByCat.set(cat, [...(selByCat.get(cat) ?? []), name]);
  }

  const out = rows.filter((a) => {
    const y = year(a);
    if (f.period === "2020" && !(y !== null && y >= 2020)) return false;
    if (f.period === "old" && !(y !== null && y < 2020)) return false;
    if (f.period === "none" && y !== null) return false;
    if (f.sources.length && !f.sources.includes(a.siteName)) return false;
    for (const [cat, names] of selByCat) {
      const ok = a.entities.some(
        (e) => e.category === cat && names.includes(e.name),
      );
      if (!ok) return false;
    }
    return true;
  });

  if (f.sort === "date") {
    out.sort((a, b) => (b.publishedTime ?? "").localeCompare(a.publishedTime ?? ""));
  }
  return out;
}
