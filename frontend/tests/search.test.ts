import { describe, it, expect } from "vitest";
import { MOCK_ARTICLES } from "@/lib/mock";
import {
  applyFilters,
  computeFacets,
  emptyFilters,
  entityKey,
  termMatch,
} from "@/lib/search";

describe("termMatch", () => {
  it("casa por título, conteúdo e nome de entidade (case-insensitive)", () => {
    expect(termMatch(MOCK_ARTICLES, "racismo").length).toBeGreaterThan(0);
    const floyd = termMatch(MOCK_ARTICLES, "george floyd");
    expect(floyd.some((a) => a.entities.some((e) => e.name === "George Floyd"))).toBe(true);
  });

  it("query vazia retorna tudo", () => {
    expect(termMatch(MOCK_ARTICLES, "")).toHaveLength(MOCK_ARTICLES.length);
  });

  it("sem correspondência retorna vazio", () => {
    expect(termMatch(MOCK_ARTICLES, "xyzinexistente")).toHaveLength(0);
  });
});

describe("computeFacets", () => {
  const facets = computeFacets(MOCK_ARTICLES);

  it("conta baldes de período somando ao total", () => {
    const { all, y2020, old, none } = facets.period;
    expect(all).toBe(MOCK_ARTICLES.length);
    expect(y2020 + old + none).toBe(all);
  });

  it("agrega fontes com contagem", () => {
    expect(facets.sources.find((s) => s.value === "Estadão")?.count).toBe(2);
  });

  it("agrupa entidades por categoria e omite categorias vazias", () => {
    const people = facets.categories.find((c) => c.key === "person");
    expect(people?.values.length).toBeGreaterThan(0);
    // não há entidades 'laws' no mock → categoria não aparece
    expect(facets.categories.some((c) => c.values.length === 0)).toBe(false);
  });
});

describe("applyFilters", () => {
  const base = emptyFilters();

  it("filtra por fonte", () => {
    const r = applyFilters(MOCK_ARTICLES, { ...base, sources: ["Estadão"] });
    expect(r).toHaveLength(2);
    expect(r.every((a) => a.siteName === "Estadão")).toBe(true);
  });

  it("filtra por entidade (OR dentro da categoria)", () => {
    const r = applyFilters(MOCK_ARTICLES, {
      ...base,
      entities: [entityKey("person", "George Floyd")],
    });
    expect(r).toHaveLength(1);
    expect(r[0].entities.some((e) => e.name === "George Floyd")).toBe(true);
  });

  it("faz AND entre categorias diferentes", () => {
    const r = applyFilters(MOCK_ARTICLES, {
      ...base,
      entities: [entityKey("person", "George Floyd"), entityKey("country", "França")],
    });
    expect(r).toHaveLength(0);
  });

  it("filtra por período 2020+", () => {
    const r = applyFilters(MOCK_ARTICLES, { ...base, period: "2020" });
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((a) => Number(a.publishedTime!.slice(0, 4)) >= 2020)).toBe(true);
  });

  it("ordena por data (mais recente primeiro)", () => {
    const r = applyFilters(MOCK_ARTICLES, { ...base, sort: "date" });
    for (let i = 1; i < r.length; i++) {
      expect((r[i - 1].publishedTime ?? "") >= (r[i].publishedTime ?? "")).toBe(true);
    }
  });
});
