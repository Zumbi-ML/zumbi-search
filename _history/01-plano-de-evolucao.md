# Zumbi — Plano de evolução da interface de busca

> Documento de entendimento + plano. Data: 2026-08-08.
> Escopo: a **interface** (frontend) do motor de busca Zumbi. O backend (API REST +
> Elasticsearch) existe mas está em desenvolvimento (WIP) e é tratado aqui como um
> **contrato de API a co-definir/evoluir**, não como algo a reconstruir.
>
> ⚠️ **Nota de fonte:** este plano foi calibrado com base no **código real** do remoto
> `git@github.com:Zumbi-ML/zmbWeb.git` (branch `main`, commit `ea03bcc` "Refactoring
> search", dez/2023). **Reconciliação já executada** (opção B): este diretório agora é um
> clone limpo desse remoto — ver §10.
>
> 🔐 **Alerta de segurança (P0):** o `.env` com `ZUMBI_API_KEY` está commitado no
> histórico do repositório. Tratar imediatamente — ver **§11 (Segurança e privacidade)**.
>
> 🧭 **Status após revisão do Codex (`REPENSAR`):** a segunda opinião independente
> encontrou correções factuais importantes — o estado atual é um **protótipo com resultados
> _dummy_** (não integrado à API), o caminho doc-cêntrico foi **removido** e a busca livre
> está **quebrada**. As partes afetadas abaixo estão **corrigidas e/ou marcadas**, e o
> **roteiro revisado (v2, "validar antes de construir")** vive em
> [`03-reconciliacao-parecer-codex.md`](03-reconciliacao-parecer-codex.md). Leia o `03`
> junto com este documento.

---

## 1. O que é o Zumbi (missão)

O Zumbi — nome que remete a Zumbi dos Palmares — se apresenta como
**"A medida da discriminação racial"**. É um **motor de busca de matérias de imprensa
sobre a população negra / discriminação racial**, de forma ampla (não só violência:
também política, movimentos, cultura/obras, leis, instituições). A proposta é permitir
que os usuários **pesquisem e interpretem os resultados de um modelo** (NLP/NER)
aplicado a essa cobertura.

Isso dá ao produto uma natureza dupla, que o plano precisa equilibrar:

1. **Buscador tradicional** — como o Google/Matscholar atual: você digita, recebe uma
   lista ranqueada de matérias, filtra, lê um trecho e vai para a fonte original.
2. **Ferramenta interpretativa** — além de "achar", o Zumbi expõe **o que o modelo
   inferiu** sobre cada matéria e sobre o conjunto de resultados (entidades, temas,
   enquadramento), servindo à pesquisa e à leitura crítica da mídia sobre raça.

O pedido central desta evolução é fazer (1) virar a experiência principal, com (2)
como camada de apoio — invertendo a lógica atual (herdada do Matscholar), que é rígida
e centrada em consulta estruturada de entidades.

---

## 2. Diagnóstico do estado atual (código real do remoto)

O projeto é um **fork do `matscholar-web`** implementado em **Dash + Flask**.

> ⚠️ **Correção pós-revisão (Codex):** NÃO é um "app funcional" integrado à API. É um
> **protótipo que renderiza a partir de um fixture estático** — o `Rester` está preso em
> **modo `dummy`** ([resters.py:85](../resters.py#L85)) e o `DummyRequester` lê **sempre**
> `json/file01.json` ([requesterfactory.py:27](../requesterfactory.py#L27)). O cliente HTTP
> real (`APIRequester`) existe mas **nunca é usado**. Portanto, tudo abaixo sobre a API é
> **intenção do cliente**, não integração comprovada. Ver [`03`](03-reconciliacao-parecer-codex.md) §1–§4.

**Stack atual:**
- **Dash 2.3.1 + Flask 2.1.1 + Flask-Caching + Flask-Compress + gunicorn**; Plotly/pandas.
- Roteamento por `pathname` em [`app.py`]: `/` e `/search`, `/extract`, `/about`, `/journals`.
- Deploy: **Dockerfile + `app.yaml` (Google App Engine, python39) + `Procfile`** (gunicorn `main:server`).
- Analytics: Google **Universal Analytics (UA-149443072-1)** — descontinuado pelo Google.

**Backend (o "motor de busca"):** uma **API REST (flask-restx) sobre MySQL** (`Zumbi-ML/zmbDB`)
— **não** Elasticsearch (corrigido; ver [`04`](04-contrato-api-real.md)). O cliente é a
classe `Rester` em [`resters.py`], que envia `x-api-key` (envs `ZUMBI_ENDPOINT`,
`ZUMBI_API_VERSION`, `ZUMBI_API_KEY`) — mas o backend **não valida a chave hoje** (check
comentado). O `ELASTIC_*` do frontend era do autosuggest abandonado.
Endpoints **declarados no cliente** (existência/shape reais **não verificados** — o cliente
roda em modo dummy):

| Método | Rota | Uso pretendido | Chamado pela UI? |
|---|---|---|---|
| `POST` | `/entries/` (`abstracts_search`) | Busca de matérias (doc-cêntrica) | **Não** (removido do produto) |
| `GET` | `stats/entities` (`entities_search`) | Frequência de entidades p/ uma query | Sim |
| `GET` | `stats/summary` (`entities_summary`) | Resumo agregado **global** (`query=None`) | Sim |
| `GET` | `/stats/journals` | Lista de veículos | Não |
| `GET` | `/stats` | Estatísticas do acervo | Não |
| `POST` | `/search/` | Busca com `group_by`/`entities`/`text` | Não |

> ⚠️ **Correção (Codex):** o `/entries/` **não** entrega hoje um buscador doc-cêntrico
> pronto. Ele **nunca é chamado** ([search/subviews/entities.py:22,28](../search/subviews/entities.py#L22)
> só usam `entities_search`/`entities_summary`) e o histórico do git mostra commits
> *"Remove references to materials and abstracts"* — o caminho doc-cêntrico foi **removido
> de propósito**. Não há evidência de que a API forneça URL, data, ranking, snippet, total
> ou paginação. **Isso precisa ser validado com o backend antes de qualquer UI** (ver
> [`03`](03-reconciliacao-parecer-codex.md) §5).

**Modelo de entidades real** ([`zmb_labels.py`] + [`language/codes_ptBR.tsv`], rótulos
em pt-BR — nada a ver com os testes stale de `vítima/perpetrador/ação`):

`pessoas` (Marielle Franco, George Floyd) · `fontes` (veículos) · `educacional`
(PUC-SP, USP) · `privado` (empresas) · `público` (STF, IBGE) · `cidades` · `estados` ·
`países` · `polícias` · `obras` (literárias/musicais) · `movimentos` (BLM, Panteras
Negras) · `político` (partidos) · `leis` (Lei Áurea) · `mídias` (desabilitado) · `texto`
(busca livre).

### Por que a base atual é "rígida demais" (evidências concretas)

1. **A barra de busca é um DSL estruturado, e a busca livre está QUEBRADA.** O usuário
   precisa digitar `pessoas: Marielle Franco, cidades: São Paulo`. O parser
   [parse_search_box](../search/util.py#L52) valida `rótulo: valor` e falha com "malformed
   query" caso contrário. **Correção (Codex):** o rótulo `texto` **não** é um filtro válido
   — `Text` não está em `all_classes()` ([zmb_labels.py:281](../zmb_labels.py#L281)), então o
   ramo que trataria texto livre ([search/util.py:124](../search/util.py#L124)) é
   **inalcançável**. Ou seja, hoje **não existe "digitar e buscar"**.
2. **Os resultados são tabelas de frequência de entidades** (nome/contagem), não uma lista
   de matérias ([search/subviews/entities.py:149](../search/subviews/entities.py#L149)) — e
   sobre **dados dummy**. Não há card de matéria, trecho, data, veículo nem link de saída.
3. **A taxonomia está duplicada em 2 fontes concorrentes** (não 3): `zmb_labels.py`
   (classes) **acopladas** ao `language/codes_ptBR.tsv` que ela lê
   ([zmb_labels.py:5](../zmb_labels.py#L5)); e os mapas legados divergentes em
   [constants.py:40](../constants.py#L40).
4. **Autosuggest desligado:** o `ESAutosuggest` é criado e **imediatamente descartado** por
   um `dcc.Input` ([search/view.py:264-279](../search/view.py#L279)); a versão morta ainda
   exporia credenciais do Elastic no browser.
5. **Legado quebrado:** `@cache.memoize` usa `cache`/`cache_timeout` **não importados**
   ([callbacks/callbacks_search.py:106](../callbacks/callbacks_search.py#L106)); `response`
   indefinido no `except` de [resters.py:90](../resters.py#L90); `app.run()` no `setup.py`;
   `/extract` órfão/quebrado; testes importam funções removidas.

### Estado das cópias locais

Ver §10. Resumo: as duas pastas locais estão **desatualizadas** (esqueletos sem a
implementação); o código real está apenas no remoto.

---

## 3. Produto-alvo (visão)

Um buscador tradicional, inspirado no Matscholar atual e em buscadores conhecidos, com
quatro superfícies principais:

### 3.1 Home / Busca
- Barra de busca central e limpa, **texto livre por padrão** (Google/Matscholar).
- **Placeholder rotativo com exemplos** (reaproveita a ideia de `exampleSearches.js` /
  `example_searches.json`) para ensinar o que dá pra procurar.
- **Autocomplete** conforme digita — o projeto já depende de
  `dash-elasticsearch-autosuggest`; a mesma capacidade de sugestão do Elastic pode
  alimentar o autocomplete no novo frontend.
- Opcional: números do acervo animados (reaproveita `count.js` + `GET /stats`).
- Filtros por entidade continuam disponíveis, mas como **busca avançada opcional**
  (chips/menus), não como sintaxe obrigatória.

### 3.2 Resultados (o coração da ferramenta)
- **Lista ranqueada de cards de matéria** (via `POST /entries/`): título, veículo/fonte,
  data, autor (se houver), **trecho (snippet) com os termos da busca destacados**, e
  "chips" das entidades que o modelo reconheceu (pessoas, movimentos, leis, locais…).
- **Botão de saída para a fonte original** ("Ler no site original"), em nova aba com
  atribuição clara — para **não competir com o tráfego da imprensa**.
- **Painel de filtros/facetas** (o "manipular resultados" que você pediu): fonte,
  período, cidade/estado/país, tipo de entidade presente (pessoa/movimento/lei/órgão…) —
  cada faceta com **contagem** (via `stats/entities`).
- **Ordenação** (relevância ↔ data) e **paginação/scroll**.
- **Estado da busca na URL** (query + filtros + página) → buscas **compartilháveis e
  citáveis** — requisito importante para uma ferramenta de pesquisa/acadêmica.

### 3.3 Detalhe / Interpretação de uma matéria
- Trecho maior + **metadados completos**.
- **O que o modelo inferiu**: entidades destacadas dentro do texto (com as cores já
  definidas em `zmb_labels`), rótulos, e — quando possível — **por que a matéria casou**
  com a busca (transparência).
- CTA para a fonte original. **Só trecho + atribuição + link** (respeito a direitos
  autorais e ao tráfego da imprensa; não hospedar a matéria completa).

### 3.4 Camada de análise / insights (opcional por busca)
- Agregações sobre o **conjunto de resultados atual** (via `stats/entities` /
  `stats/summary`): entidades mais citadas, distribuição por veículo/tempo/local.
- É aqui que o valor das antigas subviews `entities`/`everything` é **reaproveitado —
  como análise secundária**, acessível a partir dos resultados, não como a interface
  primária. Casa com a natureza "medir a discriminação racial na imprensa".

> **Mapeamento conceitual (Zumbi hoje → Zumbi proposto)**
>
> | Hoje (rígido) | Proposto |
> |---|---|
> | Barra = DSL `rótulo: valor` | Barra = **texto livre**; entidades viram busca avançada/facetas |
> | Resultado = tabelas de contagem (`stats/entities`) | Resultado = **lista de matérias** (`/entries/`) |
> | subview `entities`/`everything` | Camada de **insights** secundária |
> | Sem trecho/fonte/link de saída | Card com **trecho + veículo + link para a origem** |

---

## 4. Arquitetura recomendada

Decisões já tomadas: **frontend moderno (Next.js/React + TypeScript)** desacoplado,
consumindo a **API REST do Zumbi** (WIP).

```
┌────────────────────────┐        HTTP/JSON        ┌───────────────────────────┐
│  Frontend (Next.js)    │  ───────────────────▶   │  API REST do Zumbi (WIP)  │
│  - Home / busca        │  x-api-key              │  - Elasticsearch          │
│  - Resultados+filtros  │  /entries/ (matérias)   │  - modelo NER/NLP          │
│  - Detalhe/interpret.  │  /stats/* (facetas)     │  - coleta/ingestão         │
│  - Insights            │  autosuggest            │                           │
└────────────────────────┘                         └───────────────────────────┘
        │  (paralelismo com backend WIP)
        └── camada de dados: cliente de API tipado (o novo "Rester" em TS)
            + **fixtures/mocks** para desenvolver a UI antes/independente do backend.
```

**Princípios:**
- O frontend depende **apenas do contrato de API**, não da implementação do backend.
- **A chave `x-api-key` NÃO pode ir para o browser.** Chamar a API a partir de **Route
  Handlers / Server Components do Next.js** (BFF), guardando a credencial no servidor.
  Isso também resolve CORS e permite cache. (Hoje a credencial está em `.env` do app Dash
  — no SPA isso muda de figura e precisa de um proxy no servidor do Next.)
- Como o backend é WIP, **co-definir o contrato primeiro** e usar mocks/fixtures, para os
  dois evoluírem em paralelo sem se bloquear. A classe `Rester` (Python) vira um
  **cliente tipado em TypeScript**.
- **Estado da busca na URL** → compartilhável, com histórico/navegação do browser.
- **SSR/Server Components** nas páginas de resultado e detalhe → bom SEO.

**Stack sugerida (a confirmar):**
- Next.js (App Router) + TypeScript.
- UI/estilo a definir (Tailwind, ou manter Bulma por continuidade visual). Recomendação:
  algo leve e acessível.
- Testes: Vitest/Playwright. Os testes Python atuais servem como **documentação da
  intenção**; não serão portados.
- i18n: **pt-BR primário**.
- Analytics: **migrar de UA (descontinuado)** para GA4 ou alternativa privacy-first
  (Plausible/Umami).

---

## 5. Modelo de dados (contrato)

> ✅ **Contrato agora VALIDADO no backend real** (`Zumbi-ML/zmbDB`, MySQL) — ver
> [`04-contrato-api-real.md`](04-contrato-api-real.md). Correções ao que estava aqui:
> **(1)** o backend é **MySQL/SQLAlchemy, não Elasticsearch**; **(2)** **não existe**
> `/entries/` doc-cêntrico — a busca real (`GET /api/v1/articles/`) é **por entidade**,
> **sem texto livre, sem ranking, sem paginação e sem retornar o `content`**; **(3)** os
> **dados** de matéria (url, título, data, veículo, autor, conteúdo, entidades) **existem** e
> viabilizam os cards — mas a **busca precisa ser construída no backend**. O bloco abaixo é o
> **contrato-alvo** (a construir), não o atual.

O contrato-alvo (orientado a capacidade, a formalizar com o backend):

```jsonc
// POST /entries/  { "query": { "text": "...", "entities": {...} }, "limit": 20, "offset": 0 }
{
  "total": 1234,
  "limit": 20,
  "offset": 0,
  "entries": [
    {
      "id": "abc123",
      "titulo": "…",
      "fonte": "Folha de São Paulo",     // ZmbLabels.Source
      "url_original": "https://…",        // destino do redirecionamento
      "data": "2025-11-02",
      "autor": "…",                        // opcional
      "trecho": "…início da matéria…",     // snippet exibido no Zumbi
      "destaques": ["Marielle", "cotas"],  // termos p/ realce
      "score": 12.7,
      "entidades": {                        // o que o modelo reconheceu (interpretação)
        "pessoas": ["Marielle Franco"],
        "movimentos": ["Black Lives Matter"],
        "leis": ["Lei Áurea"],
        "cidades": ["São Paulo"], "estados": [], "paises": [],
        "publico": ["STF"], "privado": [], "educacional": [],
        "policias": [], "obras": [], "politico": []
      }
    }
  ]
}
```

Hoje as facetas só existem como **contagens** (`GET /api/v1/stats/entities` por critério;
`/stats/summary` global) — **não** atreladas a uma busca livre. Autocomplete não existe
(o autosuggest foi desligado). Fonte da verdade da **taxonomia** deve ser **única** (hoje
duplicada em 2 fontes) — um só arquivo de config compartilhado (label pt-BR + código de API
+ cor + exemplos + explicação). Ver o contrato validado e as lacunas em [`04`](04-contrato-api-real.md).

---

## 6. Ética e relação com a imprensa (requisito explícito)

- Exibir **apenas um trecho** + **atribuição clara do veículo**; nunca a matéria completa.
- **Link canônico** para a fonte, em destaque, em nova aba (`rel="noopener"`,
  `target="_blank"`); mandar o clique de saída para o veículo (bom para a imprensa).
  Sobre `noreferrer` e validação do esquema da URL, ver **§11**.
- Armazenar preferencialmente **metadados + trecho**, não o corpo integral (validar com
  backend/jurídico — hoje o `/entries/` retorna "abstracts", checar o tamanho).
- `robots.txt`/`sitemap.xml` hoje estão abertos/vazios — definir política real de
  indexação das páginas do Zumbi.

---

## 7. Roadmap por fases

> ⚠️ **Revisado pelo `03` (v2 "validar antes de construir").** A Fase 0 abaixo pressupunha
> uma API já consumível e o `/entries/` pronto — o que **não se confirmou**. A ordem
> correta agora é: **P0 segurança → validar a API real (OpenAPI + payloads reais + testes de
> contrato) → spike vertical descartável → pesquisa com usuários → só então decidir stack/
> BFF e construir**. Ver [`03`](03-reconciliacao-parecer-codex.md) §5. Trate a tabela abaixo
> como visão de destino, não como sequência de execução.

| Fase | Objetivo | Entregáveis-chave |
|---|---|---|
| **0. Fundação** | Destravar o desenvolvimento | ✅ repositório reconciliado (§10); **segurança do `.env` (§11, P0)**; decisão final de stack; **documento do contrato de API** (a partir de `/entries/` e `/stats/*`); scaffold Next.js; **fixtures** a partir de respostas reais do `/entries/` (substituindo `sample_abstracts.json`, que é de ciência dos materiais); BFF/proxy que guarda a `x-api-key` |
| **1. MVP de busca** | Fluxo tradicional ponta-a-ponta | Home com busca **texto livre**; **página de resultados** (cards com título/fonte/data/trecho via `/entries/`); **link de saída** para a fonte; roda contra mocks/BFF |
| **2. Filtros & manipulação** | "Mexer" nos resultados | Painel de **facetas com contagem** (`stats/entities`); busca avançada por entidade (opcional); **ordenação**; **paginação**; **estado na URL** |
| **3. Interpretação** | O diferencial do Zumbi | **Detalhe da matéria** com entidades destacadas no texto (cores de `zmb_labels`) e "por que casou" |
| **4. Insights** | Reaproveitar o valor analítico | **Agregações** (`stats/summary`) sobre o conjunto de resultados |
| **5. Produção** | Pronto para o público | SEO/SSR; performance; a11y; i18n pt-BR; **migrar analytics do UA**; deploy (rever alvo: hoje GAE/Docker/Heroku) |

Integração com o backend real é **incremental**: conforme cada endpoint fica estável,
troca-se o mock correspondente pela chamada via BFF, sem retrabalho de UI.

---

## 8. Riscos e decisões em aberto

> Os riscos de **segurança/privacidade** têm seção própria e acionável em **§11**.

- **Estabilidade do contrato de API** (WIP) → co-definir cedo, versionar; frontend contra mocks.
- **Segredo `x-api-key`** → nunca no browser; exige camada de servidor (BFF) no Next.js.
- **Taxonomia triplicada/inconsistente** → unificar numa única fonte da verdade.
- **Direitos autorais / tamanho do trecho** → definir com backend/jurídico.
- **Qualidade e transparência do modelo** → como comunicar incerteza dos rótulos.
- **Volume/latência do índice** → dimensiona paginação, autocomplete e agregações.
- **Alvo de deploy** → GAE/Docker/Heroku hoje; SPA muda o desenho (frontend + BFF).
- **Analytics** → UA descontinuado; escolher substituto.
- **Dados de exemplo** → `sample_abstracts.json` é de ciência dos materiais; substituir.

---

## 9. Próximos passos concretos (o que fazer já)

> Sequência revisada pós-Codex (detalhe em [`03`](03-reconciliacao-parecer-codex.md) §5):

0. **[✅ feito] Reconciliar o repositório** — clone limpo de `origin` (§10).
1. **[P0 — segurança]** rotacionar `ZUMBI_API_KEY`; `git rm --cached .env`; criar
   `.gitignore`(+`.env`), `.env.example` e **`.dockerignore`**; secret scanning (§11).
2. **Validar a API real:** obter homologação + **OpenAPI/JSON Schema**, **payloads reais
   sanitizados** e **testes de contrato**. (§5 é **proposta**, não observação.)
3. **Spike vertical descartável** contra a API real (trocar `create(…, "dummy")` por
   `"api"`): *texto livre → ≤10 matérias → título/fonte/link*. Revela se o produto é viável.
4. **Pesquisa com usuários** das duas jornadas (buscar × analisar) antes de priorizar.
5. **Decidir stack/BFF** só depois de 2–4; então construir o MVP. **Não criar fixtures
   imaginárias** antes dos payloads reais.

---

## 10. Reconciliação do repositório (itens levantados por você)

**Situação encontrada:**

| Local | git | Conteúdo |
|---|---|---|
| `/home/jeff/Documentos/dev/zumbi/web` (dir de trabalho) | init, **sem commits**, **sem remote** | Esqueleto esvaziado. Superconjunto de `zmbWeb`. Arquivos não-vazios **byte-idênticos ao remoto**. Tem o `_history/` (este plano). |
| `/home/jeff/Documentos/dev/zumbi/zmbWeb` | init, **sem commits**, **sem remote** | Esqueleto ainda menor (subconjunto de `web`). |
| **`git@github.com:Zumbi-ML/zmbWeb.git`** (remoto) | branch `main`, **24 commits** (HEAD `ea03bcc`, dez/2023) | **Implementação real** (Dash app, protótipo com dados dummy). |

> Correção: o probe inicial usou `git clone --depth 1` e por isso vi só o HEAD — daí o "1
> commit" registrado antes. O clone completo tem **24 commits** (inclui `96623fa
> "Add environment variables"`, origem do `.env` versionado).

**Conclusões:**
- Este diretório (`web`) está **desatualizado**, sim — mas é o mais completo dos dois
  locais. O `zmbWeb` local está ainda mais defasado.
- O **código de verdade está só no remoto**. Nenhuma cópia local tem a implementação nem
  aponta para o remoto.

**✅ Executado (opção B, 2026-08-08):** este diretório
(`/home/jeff/Documentos/dev/zumbi/web`) foi transformado num **clone limpo** do remoto:
`origin` → `git@github.com:Zumbi-ML/zmbWeb.git`, branch `main` rastreando `origin/main`,
**histórico completo** (`ea03bcc`, `2605272`, `3bcd679`), e o `_history/` preservado
(untracked, ainda **não commitado**). **Nenhum commit/push foi feito.** O esqueleto local
antigo era descartável (byte-idêntico ao remoto ou vazio); a cópia `…/zumbi/zmbWeb` ficou
**intocada**. O novo frontend React/Next nascerá num **diretório dedicado** do repo,
tratando o app Dash como legado/referência de domínio.

**Achado na reconciliação:** o `.env` com `ZUMBI_API_KEY` está commitado no histórico →
tratar como **P0** em §11.

---

## 11. Segurança e privacidade (revisão + ações)

### P0 — imediato: segredo vazado (`.env` commitado)
O arquivo `.env` — com `ZUMBI_ENDPOINT`, `ZUMBI_API_VERSION` e **`ZUMBI_API_KEY`** —
**está versionado e presente no histórico** do GitHub. A chave deve ser considerada
**comprometida**. Ações:
1. **Rotacionar a `ZUMBI_API_KEY`** no backend (invalidar a atual). É o passo que de fato
   neutraliza o vazamento.
2. `git rm --cached .env` e **adicionar `.env` ao `.gitignore`** (hoje ausente).
3. Criar **`.env.example`** (chaves sem valores) e **`.dockerignore`** — hoje o
   [Dockerfile:27](../Dockerfile#L27) faz `COPY . .` **sem** `.dockerignore`, então `.env`
   (e `.git`, logs) podem ir para a **imagem publicada**. **Auditar imagens já publicadas.**
4. Ligar **secret scanning** (GitHub push protection / gitleaks) no repo.
5. *(Opcional, coordenado com o time)* reescrever o histórico (`git filter-repo` ou BFG)
   e force-push para remover a chave dos commits antigos. Se não fizer, a rotação (passo 1)
   é o que mitiga.
6. Em produção, usar **secret manager** (ex.: GCP Secret Manager), não `.env` no repo.

### P1 — arquitetura do novo frontend
- **`x-api-key` nunca no browser.** Toda chamada à API passa por um **BFF/Route Handler**
  server-side que injeta a credencial. **Mas atenção (Codex):** esconder a chave **não
  protege a capacidade** — qualquer visitante chama o BFF e consome a API por tabela.
  Portanto o BFF **exige** **quota, rate limit, allowlist de rotas, timeouts, circuit
  breaker e limite de custo**, não só o proxy. (Avaliar também alternativas: gateway/reverse
  proxy mínimo, ou o backend emitir tokens temporários com escopo.)
- **Superfície do BFF:** validar/sanitizar todos os parâmetros de busca; **allowlist** de
  rotas da API (nunca repassar URL arbitrária → anti-**SSRF**); limite de tamanho de resposta.
- **Redaction de dados sensíveis:** queries podem conter **nomes de pessoas e termos
  raciais** → não logar/cachear a query bruta por padrão; separar chaves de cache, encurtar
  retenção e redigir logs/analytics.
- **Anti-XSS na renderização:** trecho, título e "destaques" vêm do backend/modelo →
  **nunca** `dangerouslySetInnerHTML` sem sanitização. Fazer o realce de termos por
  **composição de nós React** (split do texto), não por injeção de HTML; escapar tudo.
- **Links de saída:** `rel="noopener"` + `target="_blank"` (evita hijack via
  `window.opener`). **Decidir sobre `noreferrer`:** como queremos *enviar* tráfego
  atribuído à imprensa, provavelmente **não** usar `noreferrer` (senão o veículo perde o
  referrer) — trade-off com privacidade, alinhado ao `Referrer-Policy`. **Validar o
  esquema da URL** (apenas `http`/`https`) para bloquear `javascript:`/`data:` que possam
  vir de dados do modelo.
- **Headers de segurança:** CSP, HSTS, `X-Content-Type-Options: nosniff`,
  `Referrer-Policy` (coerente com a decisão acima), `Permissions-Policy`; **CORS** restrito.

### P1 — dependências e cadeia de suprimentos
Stack Python com **versões antigas** (Flask 2.1.1, Werkzeug 2.1.1, Jinja2 3.1.1, requests
2.22.0, urllib3 1.25.8, PyJWT 1.7.1, **Dash 2.3.1** — este dentro da faixa de um advisory de
**XSS**). Ações: **inventariar com `pip-audit`**, **confirmar exploitabilidade** (ex.: PyJWT
pode **nem estar em uso** — não há import de `jwt`), remover deps não usadas e atualizar com
teste. No frontend Node/Next: `npm audit`, **Dependabot/Renovate**, lockfile, licenças.

### P1 — privacidade / LGPD (sensível dado o domínio)
- **Enquadramento correto (ajuste pós-Codex):** o tema racial de uma matéria **não** torna
  automaticamente todo registro "dado pessoal sensível" — o gatilho é a **associação a uma
  pessoa natural** (matérias citam **pessoas**, e o modelo faz **inferências** sobre elas).
  Fazer **inventário de tratamento**, definir papéis **controlador/operador**, **base legal**
  (jornalística / interesse público / pesquisa acadêmica PUC-SP), retenção, **DPIA** e
  **parecer jurídico**. Atenção à **camada de insights**: agregações podem **criar perfis**.
- **Analytics:** UA está descontinuado; na migração, preferir config **privacy-aware**
  (anonimização de IP; consentimento/cookie banner conforme necessário).
- **`robots.txt`/`sitemap.xml`** hoje abertos/vazios → definir política de indexação
  (equilibrar SEO x não competir com a imprensa).

### P2 — operacional
- Logs sem PII/segredos; segredos fora de logs e mensagens de erro.
- Rotação de credenciais e backups documentados; revisão de permissões do serviço de deploy.

---

### Anexo A — Como cheguei a este entendimento
- Cópias locais são esqueletos esvaziados; o código real foi lido do remoto
  `Zumbi-ML/zmbWeb` (commit `ea03bcc`).
- Arquitetura confirmada em `app.py`, `resters.py`, `zmb_labels.py`, `constants.py`,
  `search/logic.py`, `search/util.py`, `search/subviews/entities.py`,
  `language/codes_ptBR.tsv`, `requirements.txt`, `app.yaml`.
- Domínio confirmado pelo título ("A medida da discriminação racial") e pelos exemplos em
  `codes_ptBR.tsv` (Marielle Franco, George Floyd, Black Lives Matter, Lei Áurea).
- Os testes `search/subviews/tests/*` com `vítima/perpetrador/ação` são restos
  meio-migrados do matscholar (exemplos ainda são materiais) — **não** refletem o modelo real.
- Na reconciliação (opção B) foi detectado o `.env` com `ZUMBI_API_KEY` **commitado** no
  histórico (`git ls-files` confirma) — origem da ação P0 em §11.
- Decisões desta sessão: backend **WIP**; stack **React/Next.js + API**; meta de
  **buscador tradicional** com trecho + redirecionamento à fonte.
