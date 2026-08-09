// Taxonomia de entidades do Zumbi.
// Fonte única (front): rótulo pt-BR + chave de API + cor.
// Espelha as tabelas de entidade do backend (tb_people, tb_cities, ...).

export type CategoryKey =
  | "person"
  | "place"
  | "movement"
  | "org"
  | "country"
  | "work"
  | "education";

export interface Category {
  key: CategoryKey;
  label: string;
  color: string; // CSS custom property definida em globals.css
}

export const CATEGORIES: Category[] = [
  { key: "person", label: "Pessoas", color: "var(--person)" },
  { key: "place", label: "Cidades", color: "var(--place)" },
  { key: "movement", label: "Movimentos", color: "var(--movement)" },
  { key: "org", label: "Organizações", color: "var(--org)" },
  { key: "country", label: "Países", color: "var(--country)" },
  { key: "work", label: "Obras", color: "var(--work)" },
  { key: "education", label: "Educacional", color: "var(--education)" },
];

const byKey = new Map(CATEGORIES.map((c) => [c.key, c]));

export const categoryLabel = (key: CategoryKey): string =>
  byKey.get(key)?.label ?? key;

export const categoryColor = (key: CategoryKey): string =>
  byKey.get(key)?.color ?? "var(--muted)";
