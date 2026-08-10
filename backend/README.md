# Zumbi — backend (API)

API REST (Flask + flask-restx) sobre **MySQL**. Serve a busca de matérias e as
estatísticas de entidades consumidas pelo frontend (via BFF).

## Setup

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .properties.example .properties   # e preencha (o .properties é gitignorado)
```

`.properties` guarda credenciais do MySQL e config (host/porta da API, TLS). Veja
`.properties.example` para as chaves.

## Rodar

```bash
python main.py            # sobe em api_host:api_port (ver .properties)
```

Índice/Swagger em `http://<host>:<port>/` e `/api/v1/`.

## Autenticação

Todos os endpoints `/api/v1/*` de dados exigem o header **`X-Api-Key`** (validado,
por hash, contra `tb_users`). O índice e a doc do Swagger são públicos. Para criar
uma chave: `POST /user/create` (admin) ou insira em `tb_users` o **hash** da chave.

## Endpoints principais

- `GET /api/v1/search/?q=...&limit=&offset=` — busca textual (FULLTEXT) com ranking,
  paginação, trecho e entidades.
- `GET /api/v1/articles/?<entidade>=valor` — busca por critério de entidade.
- `GET /api/v1/stats/entities`, `GET /api/v1/stats/summary` — contagens de entidades.

## Migrações

SQL em `migrations/` (ex.: índice FULLTEXT, hash das chaves). Aplicar manualmente.

## Testes

```bash
pytest            # cria um banco zumbi_db_test do zero (esquema + FULLTEXT) e roda
```

Os testes usam as credenciais do `.properties` (o usuário precisa poder criar/dropar
o banco `zumbi_db_test`). Cobrem `SearchService`, `Authorizer`/auth, `ArticleService`,
`StatsService` e o gate de `X-Api-Key`.
