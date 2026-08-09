# Zumbi — frontend

Next.js 15 (App Router) + TypeScript.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # build de produção
```

## Rotas

- `/` — home (busca).
- `/busca?q=…` — resultados (facetas + gaveta de detalhe). A busca fica na **URL**.
- `/sobre` — sobre o projeto.
- `/api/search` — **BFF**: única fonte de dados da UI; esconde a chave da API.

## Camada de dados (a "costura" com o backend)

A UI **não** fala com o backend direto — chama `/api/search`, que roda no servidor.
Em `lib/data/`:

- `provider.ts` — contrato `DataProvider` + tipos `SearchParams` / `SearchResult`
  (`{ total, hits, facets }`), o formato-alvo da resposta.
- `mockProvider.ts` — dados de `lib/mock.ts` (padrão hoje).
- `apiProvider.ts` — adapta a resposta real do `zmbDB` para `Article[]` (com TODOs nas
  lacunas: sem texto livre, sem `content`/trecho, sem ranking/paginação — ver
  `_history/04-contrato-api-real.md`).
- `index.ts` — `getProvider()` escolhe `mock`/`api` por `ZUMBI_DATA_SOURCE`.

Para ligar no backend real: copie `.env.example` para `.env.local`, preencha
`ZUMBI_API_BASE_URL` / `ZUMBI_API_KEY` e use `ZUMBI_DATA_SOURCE=api`.

`lib/`: `types.ts` (Article, espelha `tb_articles`), `categories.ts` (taxonomia de
entidades), `search.ts` (termo/facetas/filtros), `format.ts`, `highlight.tsx`.
