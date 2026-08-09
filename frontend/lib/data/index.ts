import { createApiProvider } from "./apiProvider";
import { mockProvider } from "./mockProvider";
import type { DataProvider } from "./provider";

// Fonte de dados escolhida por env (avaliado no servidor — a chave nunca vai ao cliente).
// Padrão: mock. Use ZUMBI_DATA_SOURCE=api quando o backend suportar busca textual.
export function getProvider(): DataProvider {
  return process.env.ZUMBI_DATA_SOURCE === "api"
    ? createApiProvider()
    : mockProvider;
}

export type { SearchParams, SearchResult, DataProvider } from "./provider";
