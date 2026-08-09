import type { Article } from "@/lib/types";
import type { Facets } from "@/lib/search";

// Formato-alvo da resposta de busca (o que o BFF devolve à UI, e o que o backend
// real deverá entregar quando a busca textual existir — ver _history/04).
export interface SearchParams {
  q: string;
}

export interface SearchResult {
  total: number;
  hits: Article[];
  facets: Facets;
}

export interface DataProvider {
  search(params: SearchParams): Promise<SearchResult>;
}
