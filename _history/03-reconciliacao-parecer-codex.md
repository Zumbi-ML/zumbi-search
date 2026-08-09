# 03 — Reconciliação do parecer do Codex (segunda opinião)

> Data: 2026-08-08. Reconcilia o parecer independente do Codex com o plano em
> [`01-plano-de-evolucao.md`](01-plano-de-evolucao.md) (prompt em
> [`02-...`](02-prompt-codex-revisao-independente.md)).
>
> **TL;DR:** verifiquei os pontos de maior impacto do parecer **no próprio código** (não
> aceitei nada de cara). O Codex está **correto** no essencial — inclusive em **erros que
> eu cometi** no plano. **Aceito o veredito `REPENSAR`** e reviso o plano: valida-se
> produto, API e uma fatia vertical mínima **antes** de escolher stack ou construir UI.

---

## 1. Verificação independente (evidências minhas)

| Afirmação do Codex | Minha verificação | Veredito |
|---|---|---|
| O `Rester` opera em **modo dummy** e retorna fixture estático | [resters.py:85](resters.py#L85) chama `RequesterFactory().create(session, "dummy")`; `DummyRequester` lê **sempre** `json/file01.json` ([requesterfactory.py:27](requesterfactory.py#L27)); o `APIRequester` HTTP real nunca é instanciado | **Confirmado** |
| `/entries/` (`abstracts_search`) **nunca** é chamado | Só `entities_search` e `entities_summary` são usados ([search/subviews/entities.py:22,28](search/subviews/entities.py#L22)). Histórico: commits *"Remove references to materials and abstracts"* e *"Remove Guided Search, Add search by frequency"* | **Confirmado** — e pior: o caminho doc-cêntrico foi **removido de propósito** |
| Busca livre (`texto:`) é **inalcançável** | `Text`/`texto` não está em `all_classes()` ([zmb_labels.py:281](zmb_labels.py#L281)); `valid_search_filters()` só devolve entidades ([zmb_labels.py:308](zmb_labels.py#L308)); o parser usa esses rótulos como delimitadores ([search/util.py:74](search/util.py#L74)), então o ramo `texto` em [search/util.py:124](search/util.py#L124) fica morto | **Confirmado** |
| Autosuggest é **criado e descartado**; vazaria credencial Elastic | [search/view.py:264-279](search/view.py#L264): cria `ESAutosuggest` (com `authUser/authPass` no browser) e imediatamente faz `esas = dcc.Input(...)`; `guided_search_boxes_html()` retorna container vazio | **Confirmado** |
| A barra é um **DSL rígido** | Parser exige rótulo reconhecido e lança erro caso contrário ([search/util.py:73,88](search/util.py#L73)) | **Confirmado** — e agravado pela busca livre quebrada |
| Resultados = **tabelas de frequência** de entidades | [search/logic.py:53](search/logic.py#L53) → `entities_results_query` → tabelas nome/contagem ([search/subviews/entities.py:149](search/subviews/entities.py#L149)) | **Confirmado** (sobre dados dummy) |
| `stats/entities` ignora `text/elements/top_k` | [resters.py:108-113](resters.py#L108) envia só o dicionário de entidades | **Confirmado** — facetas por consulta livre não estão demonstradas |
| `stats/summary` é **global** | [resters.py:115-120](resters.py#L115) envia `query=None` | **Confirmado** |
| **24 commits**, não 1 | `git rev-list --count HEAD` = 24; a `--depth 1` do probe inicial só trouxe o HEAD | **Confirmado** — inconsistência minha na §10 |
| Dockerfile **assa o `.env`** na imagem | [Dockerfile:27](Dockerfile#L27) `COPY . .`; **sem** `.dockerignore`; `.env` não está no `.gitignore` | **Confirmado** |
| Legado mais quebrado que o diagnóstico | `@cache.memoize(timeout=cache_timeout)` sem importar `cache`/`cache_timeout` ([callbacks/callbacks_search.py:106](callbacks/callbacks_search.py#L106)); `response` indefinido no `except` ([resters.py:90](resters.py#L90)); `long_description=app.run()` no `setup.py`; testes importam funções removidas | **Confirmado** |
| "Taxonomia triplicada" | Na prática são **2** fontes concorrentes: (1) `zmb_labels.py` (classes) **acopladas** ao `codes_ptBR.tsv` que ela lê ([zmb_labels.py:5](zmb_labels.py#L5)); (2) mapas legados em [constants.py:40](constants.py#L40) | **Confirmado com ajuste** (2, não 3) |
| `/extract` órfão e quebrado | Rota servida ([app.py:48](app.py#L48)) mas escondida na nav ([view.py:99](view.py#L99)); chama métodos ausentes do `Rester` | **Confirmado** |

## 2. Erros do plano 01 que eu reconheço

- **Chamei de "app funcional".** É um **protótipo Dash que renderiza a partir de um fixture
  dummy** (`json/file01.json`); a integração com a API real **não está demonstrada**.
- **Disse que "`/entries/` já entrega busca doc-cêntrica" e que "boa parte do buscador
  tradicional é alcançável com o backend atual".** Não sustentado: `/entries/` não é usado,
  seu shape real é desconhecido, e o caminho doc-cêntrico foi **removido** do produto.
- **Disse que "texto livre é só mais um campo do DSL".** Na implementação atual ele **não é
  sequer um filtro válido** — está quebrado.
- **Sugeri "reaproveitar o autocomplete existente".** Ele foi **desligado** (e a versão
  existente exporia credenciais do Elastic no browser).
- **Propus criar fixtures a partir de "respostas reais do `/entries/`"** como se já
  existissem — não existem; criar fixtures agora **cristalizaria um contrato imaginado**.
- **Inconsistência interna:** "1 commit" na §10 vs. "histórico completo" — são **24 commits**.
- **"Taxonomia triplicada"** → são **2** fontes.

## 3. Onde ajusto ou complemento o Codex (honestidade nos dois sentidos)

- **Taxonomia:** 2 fontes, não 3 (ver §1). O Codex também apontou isso.
- **Dependências/CVEs:** concordo com inventário via `pip-audit`, mas **confirmar
  exploitabilidade** — ex.: **PyJWT pode nem estar em uso** no código (não achei import de
  `jwt`); a severidade real depende disso. Não tratar a lista de CVEs como fato explorável
  sem checar.
- **LGPD:** o Codex está certo ao me corrigir — *o tema racial de uma matéria não torna
  automaticamente todo registro um dado pessoal sensível*; o gatilho é a **associação a uma
  pessoa natural**. Indexar pessoas + inferências, porém, **eleva** o risco. O correto é
  inventário de tratamento, papéis controlador/operador, retenção, DPIA e parecer jurídico.
- **BFF:** concordo com a ressalva — **esconder a chave não protege a capacidade**; qualquer
  visitante chama o BFF e consome a API por tabela. Precisa de quota, rate limit, allowlist,
  timeout, circuit breaker e proteção contra abuso.
- **Produto (ponto que exige a sua decisão):** o histórico do git mostra que o projeto
  **migrou de propósito** do doc-cêntrico para **análise de frequência de entidades**, e a
  página "sobre" vende justamente esse valor analítico ([about/view.py:47,83](about/view.py#L47)).
  Ou seja: **sua** decisão de virar "buscador tradicional" é um **pivô** em relação ao que o
  código virou. É uma decisão legítima de dono de produto — mas o Codex tem razão em pedir
  **validação** antes de rebaixar a camada analítica. Não é para eu decidir sozinho; é para
  você decidir com evidência (ver perguntas na §6).

## 4. Estado atual — descrição corrigida (a que vale)

> **Protótipo em Dash que renderiza resultados a partir de um fixture estático
> (`json/file01.json`), com um cliente de API HTTP escrito porém não validado (preso em
> modo dummy). A experiência atual é uma busca por DSL de entidades que devolve tabelas de
> frequência; o caminho doc-cêntrico (`/entries/`, "abstracts/materials") e o autosuggest
> foram removidos/desligados; a busca livre não é operacional. Há segredo (`ZUMBI_API_KEY`)
> versionado e legado quebrado em vários pontos.**

## 5. Plano revisado (v2) — o que muda no roteiro

**Ordem nova da Fase 0 (validar antes de construir):**

1. **[P0 Segurança]** Rotacionar `ZUMBI_API_KEY`; `git rm --cached .env`; criar
   `.gitignore`(+`.env`), **`.env.example`** e **`.dockerignore`**; ligar **secret scanning**;
   auditar se a chave foi para imagens publicadas; considerar reescrever histórico coordenado.
2. **[Validar a API real]** Conseguir ambiente de homologação + **OpenAPI/JSON Schema**,
   **payloads reais sanitizados** (inclusive erro/vazio) e **testes de contrato**. Sem isso,
   nada de UI definitiva.
3. **[Spike vertical mínimo — descartável]** Contra a **API real** (trocando o `create(…,
   "dummy")` por `"api"`): *texto livre → ≤10 matérias → título, fonte e link original*.
   É o teste que revela em dias se o produto é tecnicamente possível.
4. **[Pesquisa com usuários]** Testar as **duas jornadas** com peso igual — "encontrar
   matérias" vs. "analisar a cobertura" — antes de relegar insights a uma fase tardia.
5. **[Decisão de stack e BFF] — só depois dos passos 2–4.** Comparar *Dash incremental* ×
   *React SPA* × *Next.js/SSR* por prazo, time, necessidade de SEO e operação. Manter a
   **intenção de modernizar**, mas condicioná-la à evidência (o SSR depende, inclusive, da
   decisão de indexar ou não as páginas — ver SEO).

**Contrato orientado a capacidade** (não a rotas herdadas): `SearchRequest` +
`SearchResponse` com **hits** (id estável, url canônica, título, datas, fonte, autor, score,
snippet/highlight), **paginação/cursor**, **agregações do mesmo snapshot** da consulta,
**modelo/taxonomia** e **erros**. Se o backend não entregar isso, **reduz-se o MVP** antes
da UI.

**Segurança/privacidade (reforços sobre a §11 do 01):** `.dockerignore` + secret scanning;
**Dash 2.3.1 está na faixa de um advisory de XSS**; `pip-audit` + remoção de deps não usadas;
BFF com **quota/rate-limit/abuse** (não só esconder chave); **redaction** de queries
sensíveis em cache/logs/analytics (podem conter nomes e termos raciais); LGPD com DPIA e
papéis definidos.

**Qualidade/ops como critério de aceite desde o MVP** (não fase 5): a11y, testes, estados
vazio/erro, transparência do modelo (versão, data de processamento, confiança, contestação),
SLOs/health checks/tracing/orçamento de Elastic/runbook.

**Não criar fixtures imaginárias** antes de payloads reais (evita cristalizar ficção).

## 6. Decisões suas / perguntas que destravam o resto

> ✅ **Atualização:** o código do backend foi localizado (`Zumbi-ML/zmbDB`, MySQL) e o
> contrato foi **validado no código** — ver [`04-contrato-api-real.md`](04-contrato-api-real.md).
> Descoberta central: **os dados existem, mas a busca (texto livre / ranking / paginação /
> snippet) não** — o gargalo do "buscador tradicional" é **backend**. Restam as decisões 2–5.

1. **Existe ambiente de homologação da API e uma spec (OpenAPI)?** Quem é dono do contrato?
   (O código já responde muito — falta um ambiente rodando com dados para o spike.)
2. **A `ZUMBI_API_KEY` já foi rotacionada?** Há como auditar uso e imagens publicadas?
3. **Produto:** diante da evidência de que o projeto pendeu para análise de frequência,
   você mantém a direção "buscador tradicional" como principal, ou quer testar as duas
   jornadas antes de decidir?
4. **SEO:** as páginas de resultado do Zumbi **devem** ser indexáveis? (Define SSR/Next.js e
   a tensão com "não roubar tráfego".)
5. **Usuários prioritários:** público geral, jornalistas, pesquisadores, formuladores de
   políticas? (Muda a UX principal.)

## 7. Mudanças aplicadas ao `01`

- Banner no topo apontando para este documento e para o veredito `REPENSAR`.
- §2 corrigida: "protótipo com dummy", `/entries/` não usado/removido, busca livre e
  autosuggest quebrados, taxonomia = 2 fontes, legado quebrado.
- §5 com aviso reforçado (contrato é **proposta**, não observado).
- §7/§9 remetendo à Fase 0 revisada **deste** documento (spike-first).
- §10 corrigida (24 commits) + `.dockerignore`/`.env` na imagem.
- §11 reforçada (itens de segurança acima).
