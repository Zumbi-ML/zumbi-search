import type { CategoryKey } from "@/lib/categories";
import { computeFacets } from "@/lib/search";
import type { Article, Entity } from "@/lib/types";
import type { DataProvider, SearchParams, SearchResult } from "./provider";

/**
 * Provedor do backend real (Zumbi-ML/zmbDB), endpoint `GET /api/v1/search/`
 * (busca FULLTEXT com ranking, paginação, trecho e entidades).
 *
 * Limitação atual (MVP): pedimos uma página (top-N por relevância) e as facetas
 * são calculadas sobre essa página. Paginação/facetas server-side ficam para a
 * fase de escala (ver _history/04).
 */

// Rótulo de entidade do backend -> categoria do front (as demais são ignoradas).
const API_LABEL_TO_CATEGORY: Record<string, CategoryKey> = {
  people: "person",
  cities: "place",
  states: "place",
  countries: "country",
  movements: "movement",
  works: "work",
  educational: "education",
  private: "org",
  public: "org",
  polices: "org",
  political: "org",
};

interface RawHit {
  hashed_url: string;
  url: string;
  title: string;
  site_name: string;
  published_time: string | null;
  authors: string | null;
  snippet: string;
  score: number;
  entities: Record<string, string[]>;
}

interface RawResponse {
  total: number;
  limit: number;
  offset: number;
  hits: RawHit[];
}

function adaptHit(h: RawHit): Article {
  const entities: Entity[] = [];
  for (const [label, names] of Object.entries(h.entities ?? {})) {
    const category = API_LABEL_TO_CATEGORY[label];
    if (!category || !Array.isArray(names)) continue;
    for (const name of names) entities.push({ name, category });
  }
  return {
    hashedUrl: h.hashed_url,
    url: h.url,
    title: h.title,
    content: h.snippet ?? "", // a busca devolve o trecho, não o texto integral
    publishedTime: h.published_time || null,
    siteName: h.site_name ?? "",
    authors: h.authors || null,
    entities,
  };
}

const PAGE_SIZE = 50;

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
      const term = (q ?? "").trim();
      if (!term) return { total: 0, hits: [], facets: computeFacets([]) };

      const url = new URL(`${baseUrl.replace(/\/+$/, "")}/api/v1/search/`);
      url.searchParams.set("q", term);
      url.searchParams.set("limit", String(PAGE_SIZE));

      const res = await fetch(url, {
        headers: { "x-api-key": apiKey },
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`API respondeu ${res.status}`);

      const data = (await res.json()) as RawResponse;
      const hits = (data.hits ?? []).map(adaptHit);
      return {
        total: data.total ?? hits.length,
        hits,
        facets: computeFacets(hits),
      };
    },
  };
}
