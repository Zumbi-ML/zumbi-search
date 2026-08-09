import type { CategoryKey } from "@/lib/categories";
import { computeFacets } from "@/lib/search";
import type { Article, Entity } from "@/lib/types";
import type { DataProvider, SearchParams, SearchResult } from "./provider";

/**
 * Adaptador para o backend real (Zumbi-ML/zmbDB, `GET /api/v1/articles/`).
 *
 * ⚠️ LACUNAS DO BACKEND ATUAL (ver _history/04-contrato-api-real.md):
 *  - Não há busca por TEXTO LIVRE (só match por nome de entidade).
 *  - A busca NÃO retorna `content` → sem trecho/snippet.
 *  - Sem ranking, sem paginação, sem filtro por período.
 * Este provider deixa a ligação pronta; a busca textual completa depende de
 * evolução do backend (ex.: índice FULLTEXT do MySQL).
 */

// Rótulo de entidade da API -> categoria do front (simplificação a reconciliar).
const API_LABEL_TO_CATEGORY: Record<string, CategoryKey> = {
  people: "person",
  cities: "place",
  states: "place",
  countries: "country",
  movements: "movement",
  works: "work",
  educationals: "education",
  educational: "education",
  privates: "org",
  publics: "org",
  polices: "org",
  parties: "org",
  political: "org",
  media: "org",
  sources: "org",
};

const META_KEYS = new Set([
  "title",
  "keywords",
  "section",
  "site_name",
  "authors",
  "published_time",
  "url",
]);

interface RawArticle {
  title?: string;
  site_name?: string;
  authors?: string;
  published_time?: string;
  url?: string;
  [key: string]: unknown; // demais chaves = entidades (arrays de nomes)
}

function adapt(hashedUrl: string, raw: RawArticle): Article {
  const entities: Entity[] = [];
  for (const [key, value] of Object.entries(raw)) {
    if (META_KEYS.has(key) || !Array.isArray(value)) continue;
    const category = API_LABEL_TO_CATEGORY[key];
    if (!category) continue;
    for (const name of value as string[]) entities.push({ name, category });
  }
  return {
    hashedUrl,
    url: raw.url ?? "",
    title: raw.title ?? "",
    content: "", // backend de busca não devolve content hoje (ver _history/04 §4)
    publishedTime: raw.published_time || null,
    siteName: raw.site_name ?? "",
    authors: raw.authors || null,
    entities,
  };
}

export function createApiProvider(): DataProvider {
  const baseUrl = process.env.ZUMBI_API_BASE_URL;
  const apiKey = process.env.ZUMBI_API_KEY;

  return {
    async search({ q }: SearchParams): Promise<SearchResult> {
      if (!baseUrl || !apiKey) {
        throw new Error(
          "ZUMBI_API_BASE_URL / ZUMBI_API_KEY não configurados (ver .env.example).",
        );
      }
      // Heurística temporária: sem busca textual no backend, mandamos o termo como
      // critério de "people". Trocar pela rota de busca textual quando existir.
      const url = new URL(`${baseUrl.replace(/\/+$/, "")}/api/v1/articles/`);
      if (q) url.searchParams.set("people", q);

      const res = await fetch(url, {
        headers: { "x-api-key": apiKey },
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`API respondeu ${res.status}`);

      const raw = (await res.json()) as Record<string, RawArticle>;
      const hits = Object.entries(raw).map(([hash, a]) => adapt(hash, a));
      return { total: hits.length, hits, facets: computeFacets(hits) };
    },
  };
}
