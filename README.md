# Zumbi — web

Interface de busca do **Zumbi**: matérias da imprensa brasileira sobre a população
negra. O fluxo é buscar → ler um trecho → ir à **fonte original** (para não competir
com o tráfego dos veículos), com as entidades reconhecidas pelo modelo como leitura e
filtro.

## Estrutura

- **`frontend/`** — a aplicação web (Next.js 15 + TypeScript). Ver [`frontend/README.md`](frontend/README.md).
- **`_history/`** — plano de evolução, revisões (Codex), contrato de API validado e os
  protótipos de design.

> O app Dash original (fork do `matscholar-web`) foi removido nesta reformulação.
> Continua recuperável no histórico do git, se necessário.

## Rodar

```bash
cd frontend
npm install
npm run dev   # http://localhost:3000
```

## Ligar com a API

A UI conversa com um **BFF** (`frontend/app/api/search`) que esconde a chave e escolhe a
fonte de dados por variável de ambiente. Hoje o padrão é `mock`; para apontar ao backend
real (`Zumbi-ML/zmbDB`), configure `frontend/.env.local` (ver `frontend/.env.example`) e
troque `ZUMBI_DATA_SOURCE=api`. As lacunas do backend (busca textual, trecho, ranking,
paginação) estão documentadas em [`_history/04-contrato-api-real.md`](_history/04-contrato-api-real.md).
