import { MOCK_ARTICLES } from "@/lib/mock";
import { computeFacets, termMatch } from "@/lib/search";
import type { DataProvider, SearchParams, SearchResult } from "./provider";

// Provedor padrão: roda sobre os dados ilustrativos de lib/mock.ts.
export const mockProvider: DataProvider = {
  async search({ q }: SearchParams): Promise<SearchResult> {
    const hits = termMatch(MOCK_ARTICLES, q);
    return { total: hits.length, hits, facets: computeFacets(hits) };
  },
};
