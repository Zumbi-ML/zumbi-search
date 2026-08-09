# 04 — Contrato real da API do Zumbi (validado no código do backend)

> Data: 2026-08-08. Fecha a pergunta nº1 do [`03`](03-reconciliacao-parecer-codex.md) ("a
> API existe? qual o shape real?"). Backend inspecionado: **`Zumbi-ML/zmbDB`** (branch
> `main`, HEAD `587e850`). A cópia local em `/home/jeff/Documentos/dev/zumbi/zmbDB` é **outro
> esqueleto esvaziado** (todos os `.py` = 0 bytes, sem commits) — o código real está no
> remoto, como aconteceu com o `web`.
>
> **Resumo de uma linha:** os **dados** para um buscador tradicional **existem** (url,
> título, data, veículo, autores, conteúdo, entidades), mas a **capacidade de busca não** —
> não há busca por texto livre, nem ranking, nem paginação, e o endpoint de busca **nem
> devolve o texto** para o trecho. Construir o "buscador tradicional" exige **trabalho no
> backend**, não só no frontend.

---

## 1. O que o backend é (verificado)

- **Flask + flask-restx** expondo Swagger, sobre **MySQL via SQLAlchemy ORM**
  ([db/credentials.py:12](../../zmbDB/db/credentials.py) → `mysql://user:pwd@host/name`).
  **Não é Elasticsearch** — corrige a suposição do `01` (o `ELASTIC_*` do frontend era do
  autosuggest abandonado).
- Config por arquivo **`.properties`** lido em runtime ([utils.py](../../zmbDB/utils.py)),
  que **está no `.gitignore`** (segredos do banco **não** versionados — bom).
- Prefixo base **`/api/v1`**; namespaces `articles`, `stats`, `users`
  ([api/__init__.py:23-26](../../zmbDB/api/__init__.py)).

## 2. Endpoints reais

| Método | Rota | O que faz | Resposta (shape real) |
|---|---|---|---|
| `GET` | `/api/v1/articles/` | Busca artigos por **critério de entidade** (query params por rótulo, ex.: `?people=Marielle&cities=São Paulo`) | **dict indexado por `hashed_url`**; cada valor = `{<entidade>: [nomes...], title, keywords, section, site_name, authors, published_time, url}`. **Sem** `content`, sem score, sem paginação |
| `GET` | `/api/v1/articles/<hashed_url>` | Entidades de 1 artigo por hash | idem, para 1 artigo |
| `POST` | `/api/v1/articles/` | Ingestão de artigo (+entidades) | `{data, message, status_code}` |
| `GET` | `/api/v1/stats/entities` | **Contagem** de entidades para um critério | mapa `{entidade: [{name, count}]}` |
| `GET` | `/api/v1/stats/summary` | Entidades mais frequentes (topk) | idem, global |
| `GET` | `/api/v1/users/...` | Gestão de usuários/chaves | — |
| `POST` | `/user/create`, `/article/create` | Rotas admin legadas (fora do `/api/v1`) | — |
| `GET` | `/` | Renderiza o `README.md` | HTML |

> A busca real usa `class_.name LIKE '%valor%'` por entidade, faz **OR/união** entre
> entidades, e depois preenche os metadados do artigo
> ([searchers.py:46-55](../../zmbDB/db/tb_searchers/searchers.py),
> [article_service.py:52-71](../../zmbDB/db/article_service.py)). É **match de substring em
> nomes de entidade**, não busca textual.

## 3. Modelo de dados do artigo (o que já existe — `tb_articles`)

`hashed_url` (id estável) · **`url`** (fonte original) · **`content`** (texto integral) ·
**`published_time`** (Date) · **`title`** · `keywords` · `section` · **`site_name`**
(veículo) · **`authors`** · `html` · `meta_data` · `added` · `last_modified` · `miner`.
Entidades em tabelas separadas (`tb_people`, `tb_cities`, …) ligadas por `hashed_url`.

**Entidades (14):** sources, media, movements, people, educational, private, public, works,
cities, states, countries, laws, polices, political. (`actions` removido/comentado.)

## 4. Capacidade × lacuna para o "buscador tradicional"

| Requisito do produto-alvo | Existe hoje? | Observação |
|---|---|---|
| Dados por matéria: título, veículo, data, autor, **URL da fonte** | ✅ Sim | Em `tb_articles` |
| **Conteúdo** para gerar trecho/snippet | ✅ Armazenado | ❌ mas **não é retornado** pela busca (só título/meta). Precisa incluir na resposta ou buscar por hash |
| **Busca por texto livre** (título/corpo) | ❌ Não | Só há match por nome de entidade. **Precisa ser construída** |
| **Ranking/relevância** | ❌ Não | Resultado é dict sem ordenação |
| **Paginação** (limit/offset/cursor) | ❌ Não | Retorna tudo que casa |
| **Facetas do conjunto de resultados** | ⚠️ Parcial | Só contagens globais/por critério (`stats/*`), não facetas atreladas a uma busca livre |
| Semântica **AND/OR**, pesos por campo | ❌ Não | União simples entre entidades |
| Filtro por **período** | ❌ Não | `published_time` existe, mas não é filtro na busca |

## 4b. Dados reais — validado em `zumbi_db` (5.389 artigos, 2011–2022)

Inspeção direta do banco (via `results.txt`):

**Cobertura de campos do artigo (de 5.389):**

| Campo | Preenchidos | % | Implicação |
|---|---|---:|---|
| `url` (fonte) | 5.389 | **100%** | ✅ link de saída sempre existe |
| `title` | 5.381 | 99,9% | ✅ |
| `content` | 5.373 | 99,7% | ✅ trecho viável (média **~4.744 chars/artigo**) |
| `site_name` (veículo) | 5.100 | 94,6% | ✅ filtro por veículo viável |
| `published_time` (data) | **2.896** | **53,7%** | ⚠️ **~46% sem data** → ordenação/filtro por data cobre só metade |
| `authors` | 1.594 | 29,6% | opcional |

- **Período:** 2011-05-17 a 2022-03-31 → **corpus estático de pesquisa** (não é feed ao vivo).
  Isso **reduz** a preocupação de "roubar tráfego"/SEO (acervo fixo, uso acadêmico).
- **Veículos:** dominado por **Folha (1.581)** e **Estadão (966)**, cauda com G1, BBC, CNN,
  O Globo, VEJA… (imprensa brasileira real).
- **Domínio confirmado pelos dados:** matérias sobre **racismo/população negra** (ex.: "Cliente
  negro diz ter sofrido racismo…", caso Carrefour/João Alberto, George Floyd, Ana Maria Braga).

**Entidades (nº de linhas):** people **45.504** · privates 18.069 · countries 6.084 · publics
4.285 · cities 4.040 · media 3.302 · works 2.901 · educationals 2.511 · states 1.178 · polices
1.047 · parties 1.004 · movements 825 · **sources 0** · **laws 0**.

**Problemas de qualidade de dados (reais, impactam facetas e trechos):**
1. 🔴 **Entidades não normalizadas** — o mesmo nome aparece em formas diferentes:
   *"Bolsonaro" (459)* vs *"Jair Bolsonaro" (410)*; *"George Floyd" (588)* vs *"Floyd" (145)*;
   *"Trump"/"Donald Trump"*, *"Biden"/"Joe Biden"*. **Fragmenta contagens** → facetas e "top
   entidades" ficam ruidosas. Precisa de canonicalização/merge.
2. ⚠️ **`sources` e `laws` vazias** → não usar como faceta (o veículo vem de `site_name`).
3. ⚠️ **~46% sem data** → definir fallback (usar `added`/data de coleta, ou marcar "sem data").
4. ⚠️ **Ruído de scraping no `content`** (legendas de foto, trechos em inglês, `\n\n`) → o
   "começo da matéria" às vezes é legenda; melhor **snippet em torno do termo buscado** que o
   início fixo.

**Impacto na decisão do motor de busca:** com **~5,4k artigos**, o volume é **pequeno** —
**MySQL 8 `FULLTEXT`** (índice em `content`/`title`) resolve busca livre + relevância
instantaneamente. **Elasticsearch seria over-engineering agora**; fica como opção futura se o
acervo crescer/virar feed. Isso **destrava o MVP** sem nova infra.

## 5. Segurança e bugs achados no backend

- 🔴 **Autenticação desativada:** `is_api_key_valid()` **sempre retorna `True`** (o check real
  está comentado) — [main.py:78-84](../../zmbDB/main.py). A API está, na prática, **aberta**.
- 🟢 **Segredos:** o `.env` do backend só tem `PYTHONHASHSEED`; o `.properties` (credenciais
  MySQL) está **gitignorado**. (Diferente do frontend, que **vazou** a `ZUMBI_API_KEY`.)
- 🟡 `mysql://` sem TLS e driver antigo; parser de `.properties` frágil (match por substring).
- 🐞 **Bug:** `MovementsSearcher.query` usa `Educational`/`TableEducationals`
  ([searchers.py:184-186](../../zmbDB/db/tb_searchers/searchers.py)) → busca de **movimentos
  está quebrada**.
- 🐞 `ArticlesSearcher.query` faz `results[0]` sem checar existência → `IndexError` se vazio.

## 6. O que isso muda no plano (01 e 03)

1. **"Validar a API" (passo 2 do `03`) está, no essencial, feito** — mas o resultado é que a
   API **não sustenta** um buscador tradicional hoje. O gargalo é **backend**, não frontend.
2. **Decisão de motor de busca — resolvida pelos dados:** com ~5,4k artigos, usar **MySQL 8
   `FULLTEXT`** (índice em `content`+`title`, `MATCH…AGAINST` com relevância). Simples, sem
   nova infra, instantâneo nesse volume. **Elasticsearch/OpenSearch fica adiado** (só se o
   acervo crescer muito ou virar feed ao vivo).
3. **Backend precisa, no mínimo:** endpoint de busca por texto livre; incluir `content`
   (ou um `snippet`/highlight) na resposta; ranking; paginação; filtro por período; e
   facetas atreladas ao conjunto de resultados.
4. **O spike vertical** deve rodar contra este backend real (subir MySQL + `.properties` +
   `main.py`), medindo o que dá pra entregar **sem** reescrever a busca — provavelmente uma
   "busca por entidade → lista de matérias com link", que já é possível com os dados atuais.
5. **Contrato-alvo orientado a capacidade** (para o backend evoluir): `SearchRequest{ q,
   filtros{entidades,período,veículo}, sort, page/cursor }` → `SearchResponse{ total, hits[
   {hashed_url, title, url, site_name, published_time, authors, snippet, highlights,
   entities{}, score} ], facets{} }`.
6. **Segurança:** religar a autenticação por `X-Api-Key` no backend é **P0** junto com a
   rotação da chave vazada do frontend.

## 7. Reconciliação do repositório do backend (pendente — sua decisão)

Igual ao `web`: a pasta local `/home/jeff/Documentos/dev/zumbi/zmbDB` é esqueleto vazio; o
código real está em `Zumbi-ML/zmbDB` (`main`, 55 commits à frente do `master`). **Não mexi
nela** — se quiser, faço o mesmo clone-limpo (opção B) que fizemos no frontend.
