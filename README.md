# Zumbi

Buscador de matérias da imprensa brasileira sobre a população negra: buscar → ler um
trecho → ir à **fonte original** (para não competir com o tráfego dos veículos), com as
entidades reconhecidas pelo modelo como leitura e filtro.

Monorepo (frontend + backend no mesmo lugar).

## Estrutura

- **`frontend/`** — aplicação web (Next.js 15 + TypeScript). Ver [`frontend/README.md`](frontend/README.md).
- **`backend/`** — API (Flask + flask-restx) sobre **MySQL** (importada de `Zumbi-ML/zmbDB`
  preservando o histórico). Ver [`backend/README.md`](backend/README.md).
- **`_history/`** — plano de evolução, revisões (Codex), contrato de API validado e os
  protótipos de design.

> O app Dash original (fork do `matscholar-web`) foi removido na reformulação do frontend;
> continua recuperável no histórico do git.

## Rodar

**Frontend**
```bash
cd frontend
npm install
npm run dev        # http://localhost:3000
```

**Backend** (ver `backend/README.md` para detalhes)
```bash
cd backend
# configurar .properties (credenciais MySQL) — está no .gitignore
python main.py
```

## Ligar o frontend na API

A UI conversa com um **BFF** (`frontend/app/api/search`) que esconde a chave e escolhe a
fonte de dados por env. Padrão: `mock`. Para apontar ao backend real, configure
`frontend/.env.local` (ver `frontend/.env.example`) com `ZUMBI_DATA_SOURCE=api` +
`ZUMBI_API_BASE_URL`/`ZUMBI_API_KEY`.

As lacunas do backend para o "buscador tradicional" (busca textual, trecho, ranking,
paginação) estão documentadas em [`_history/04-contrato-api-real.md`](_history/04-contrato-api-real.md)
— é a próxima frente de trabalho.
