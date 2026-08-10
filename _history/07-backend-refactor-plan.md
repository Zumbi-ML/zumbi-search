# 07 — Plano de refatoração do backend (boas práticas)

> Data: 2026-08-09. Objetivo: melhorar o `backend/` em **desacoplamento, duplicação (DRY),
> encapsulamento OO e consistência**, sem quebrar o contrato consumido pelo frontend/BFF.
>
> **Revisado após parecer do Codex** (2026-08-09). Mudanças aceitas: (a) adicionado **R0**
> (correção transacional urgente + bugs de robustez) como primeiro passo; (b) **testes de
> caracterização** antes de refatorar; (c) R1 **não** elimina o N+1 (movido pro backlog de
> escala); (d) R5 **estreitado** — preservar `/api/v1/search/` byte-for-byte; (e) R4 **sem
> cache de validação de chave**; (f) R6 **sem** migração física de coluna agora; (g) R3
> ampliado (cwd, env, URL-encode, validação). Princípio-guia: **R0–R4 estritamente
> compatíveis**; envelope global e migrações físicas ficam para uma 2ª iniciativa.

---

## 1. Diagnóstico (com referências)

### 1.1 Correção / robustez (urgente — vira R0)
- **Transação errada no `with`**: [`BaseService.__exit__`](../backend/db/base_service.py#L20)
  ignora `exc_info`, **comita mesmo quando o bloco sai por exceção** e **nunca faz rollback**.
  O mesmo padrão está no `BaseSearcher.__exit__`. Esperado:
  ```python
  if exc_type is not None:
      self._session.rollback()
  elif self._commit_on_exit:
      self._session.commit()
  ```
- **Default mutável**: [`responder.json_response(status_code, data=[], ...)`](../backend/responder.py#L8)
  usa `data=[]` como default (bug clássico de estado compartilhado).
- **`ArticlesSearcher.query`** faz `results[0]` sem checar existência → `IndexError` se vazio.

### 1.2 Duplicação (DRY)
- **14 classes `*Searcher` quase idênticas** em `db/tb_searchers/searchers.py` (~330 linhas):
  só trocam tabela e label. Copy-paste já gerou bugs (`MovementsSearcher`→`TableEducationals`,
  corrigido; `SourcesSearcher.count_by_name` sem `name`).
- **`zmb_labels.py`**: ~30 classes minúsculas, cada uma só um `api()` com string fixa —
  taxonomia (dado) modelada como boilerplate; `api()` sem `@staticmethod`.
- **Mapeamento `label ↔ tabela ↔ categoria` em 5+ lugares**: `article_service._table_mapping`
  (~110, e **cria instâncias** eagerly), `_all_searchers` (~30), `stats_service._searcher_mapping`,
  `search_service.ENTITY_TABLES`, `conftest._ENTITY_TABLES`, e no front `API_LABEL_TO_CATEGORY`.
- `reqparse` montado igual em articles/stats resources.

### 1.3 Desacoplamento / configuração
- [`utils.get_property`](../backend/utils.py#L5): casa por **substring**, `split(":")[1]` quebra
  com `:` no valor, **relê o arquivo a cada chamada**, e **depende do cwd** (`open(".properties")`).
- [`credentials.py`](../backend/db/credentials.py): lê config **no import** e **cria engine novo a
  cada `get_session()`** (sem pool reusado); Authorizer cria engine+sessão **por request**. A URL
  `mysql+pymysql://{user}:{pwd}@...` **não faz URL-encode** de user/senha (quebra com `@`/`:`/`/`).
- Sem separação de ambientes; `db_utils.drop_n_create_db` opera no banco de **produção**.

### 1.4 Consistência / eficiência
- **3 envelopes de resposta**: `main.build_response`, `responder.json_response`, dict cru nos
  resources. **Mas o `/api/v1/search/` já tem um contrato fixo** que o front consome
  ([apiProvider.ts](../frontend/lib/data/apiProvider.ts)): `{total, limit, offset, hits}`.
- **Modelo**: `TableEducationals/Privates/Publics` mapeiam atributo `name`→coluna física
  `'title'` (só o nome físico é legado; o ORM já encapsula).
- **N+1** em `article_service._search` (1 query/searcher + 1 meta/artigo) e 14 queries/página em
  `search_service._entities_for`. **Não são resolvidos por R1/R2** → backlog de escala.

---

## 2. Refatorações

### R0 — Correção transacional + robustez (primeiro, urgente)
- `BaseService.__exit__` (e `BaseSearcher.__exit__`): rollback em exceção, commit só no caminho
  feliz, fechar sempre. **Com testes** de commit / rollback / close.
- `responder.json_response`: `data=None` → `data = [] if data is None else data`.
- `ArticlesSearcher.query`: usar `.first()`/guarda em vez de `results[0]`.
Risco baixo; corrige bugs reais. **Não muda contrato.**

### R1 — Registry único de entidades (fonte da verdade) ⭐
Módulo `db/entities.py` com **classes, nunca instâncias**, em **tupla**, com validação no import:
```python
@dataclass(frozen=True)
class EntityDef:
    label: str          # "people"
    table: type         # TablePeople
    is_meta: bool = False

ENTITIES = (EntityDef("people", TablePeople), ..., EntityDef("sources", TableSources, is_meta=True))
BY_LABEL = {e.label: e for e in ENTITIES}
assert len(BY_LABEL) == len(ENTITIES), "labels duplicados no registry"
```
`article_service`, `stats_service`, `search_service` e o `conftest` derivam daqui. Inserção vira
`row = BY_LABEL[label].table(hashed_url=..., name=...)` (sem instância antecipada).
**Nota:** isso remove a *duplicação do mapeamento*, **não** o N+1 (que fica no backlog de escala).

### R2 — Searcher parametrizado ⭐
Uma `EntitySearcher(BaseSearcher)` que recebe um `EntityDef`; remove ~300 linhas e a classe de
bugs de copy-paste. Remover `import *` (wildcard) gradualmente. Manter **aliases temporários** das
classes antigas se houver algum consumidor externo do pacote.

### R3 — Config única e injetável
Um `Config` (dataclass) que parseia `.properties` **uma vez**, e:
- **Caminho independente do cwd** (resolver relativo ao módulo/raiz do backend, ou via env).
- **Variáveis de ambiente sobrepõem** `.properties`.
- **`sqlalchemy.engine.URL.create(...)`** (ou URL-encode) para user/senha com caracteres especiais.
- **Validação explícita** dos campos obrigatórios (erro claro se faltar).
- **Sem segredos** em mensagens de erro/log.
`credentials`/`main` recebem `Config` em vez de ler globais no import.

### R4 — Engine/sessão reutilizados
**Um** `engine` + `sessionmaker` reusados; no Flask, sessão por request via `teardown_appcontext`,
com rollback/close bem definidos. **Sem cache de validação de chave** por ora (revogação/expiração);
o pool já elimina o custo de conexão física — **medir** antes de otimizar a query de auth.

### R5 — Padronização **apenas de erros** (contrato de sucesso intacto)
Um `@app.errorhandler` central + envelope de **erro** consistente, e padronizar os endpoints
**legados**. **Preservar `/api/v1/search/` byte-for-byte** (`{total, limit, offset, hits}`) — o BFF
depende dele. Um envelope global de sucesso seria **nova versão da API**, em iniciativa separada.

### R6 — Robustez/consistência pontual (sem migração física)
`@staticmethod` onde couber; guardas; convergir idioma nos comentários novos. **NÃO** renomear a
coluna `'title'`→`'name'` agora (o atributo Python já é `name`; só o nome físico é legado e o ORM
encapsula) — **documentar e adiar** para quando houver benefício funcional.

---

## 3. Ordem de execução (ordem recomendada pelo Codex)
1. **R0** — transações, `ArticlesSearcher` vazio, default mutável do `responder`.
2. **Testes de caracterização** dos contratos atuais (HTTP do `/api/v1/search/`, config,
   ciclo transacional, artigo vazio, integridade do registry).
3. **R1** — registry único + validação de labels.
4. **R2** — `EntitySearcher`, removendo wildcard imports aos poucos.
5. **R3** — config injetável.
6. **R4** — engine/`sessionmaker` reusados, lifecycle + rollback.
7. **R5** — padronização de erros **sem** alterar respostas de sucesso.
8. **Fase separada** — migrações de API/esquema (envelope global, coluna `name`).

**Guardrails:** `cd backend && pytest` verde a cada passo; contrato do `/api/v1/search/` intacto
em R0–R5; se algum dia mexer no envelope, atualizar o `apiProvider` + rodar o e2e.

## 4. Backlog de escala (fora desta refatoração)
- **N+1** em `article_service._search` e as 14 queries/página de `search_service._entities_for`.
- Paginação/facetas **server-side**.
- NER sobre `folhanews_db` (149k) para ampliar o acervo.
- Envelope de sucesso unificado como **API v2**; migração física da coluna `name`.

## 5. Testes (rede ampliada)
A suíte atual (14) é boa mas pequena para isto. Antes/durante, adicionar: **contrato HTTP**,
**config**, **ciclo transacional** (commit/rollback/close), **artigo vazio**, **integridade do
registry** (labels únicos, todo label tem tabela). *(Nota: os 14 testes passam no venv do projeto;
o ambiente do Codex acusou falta de `sqlalchemy` — é limitação do ambiente dele, não da suíte.)*
