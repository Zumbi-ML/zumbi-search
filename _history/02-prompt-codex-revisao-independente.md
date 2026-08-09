# Prompt para o Codex — segunda opinião independente sobre o plano de evolução do Zumbi

> **Como usar:** rode o Codex (ou outro agente) na raiz deste repositório
> (`/home/jeff/Documentos/dev/zumbi/web`) e cole o bloco de prompt abaixo (da seção
> "PROMPT" até o fim). O objetivo é uma **revisão adversarial e independente** do plano em
> [`_history/01-plano-de-evolucao.md`](01-plano-de-evolucao.md) — procurando **correções,
> premissas erradas e pontos cegos**, não uma validação.

---

## PROMPT

Você é um(a) **arquiteto(a) de software e revisor(a) de segurança sênior**, contratado(a)
para dar uma **segunda opinião independente e cética** sobre um plano de evolução de
produto. Seu trabalho **não é concordar** com o plano: é encontrar onde ele está **errado,
incompleto, arriscado ou baseado em suposições não verificadas**. Assuma que o autor do
plano pode ter cometido erros factuais e pontos cegos — sua missão é encontrá-los com
**evidência no código**.

Trabalhe em **modo somente-leitura**: não modifique arquivos, não faça `commit`/`push`,
não rode deploy, e **não chame a API real** nem imprima segredos. Em especial, **nunca
exponha o valor de `ZUMBI_API_KEY`** ou de qualquer credencial em `.env`.

Responda em **português (pt-BR)**. Sempre que afirmar algo sobre o código, **cite
`arquivo:linha`**.

### 1) Contexto (trate tudo abaixo como "afirmações a verificar", não como verdade)

- **Zumbi** ("A medida da discriminação racial") é a **interface de um motor de busca** de
  **matérias de imprensa sobre a população negra / discriminação racial** (amplo, não só
  violência). Objetivo do produto: permitir que usuários **pesquisem e interpretem os
  resultados de um modelo** (NLP/NER) aplicado a essa cobertura.
- O código atual é um **fork do `matscholar-web`** em **Dash + Flask**, consumindo uma
  **API REST do Zumbi apoiada em Elasticsearch** via a classe `Rester` (`resters.py`),
  autenticada por header `x-api-key`. O backend **existe mas está em desenvolvimento (WIP)**.
- **Decisões que o time já tomou** (o plano parte delas — você pode e deve **questioná-las**
  se houver base técnica): (a) **modernizar** a interface para **React/Next.js + API**,
  abandonando o Dash; (b) transformar num **buscador tradicional** (busca livre → lista
  ranqueada de matérias → filtros/facetas → **trecho** da matéria → **redirecionamento à
  fonte original** para não competir com o tráfego da imprensa); (c) manter uma camada
  **interpretativa/analítica** secundária.
- O plano completo está em `_history/01-plano-de-evolucao.md`. **Leia-o por completo antes
  de começar.**

### 2) Sua tarefa

1. **Reconstrua você mesmo(a)** o entendimento do estado atual a partir do **código**
   (não do plano). Só depois **compare** com a §2 ("Diagnóstico do estado atual") do plano
   e **liste divergências** — coisas que o plano afirma e que o código contradiz ou não
   sustenta.
2. **Cace pontos cegos e correções** no plano inteiro (visão, arquitetura, contrato de
   API, roadmap, segurança, privacidade).
3. **Desafie as decisões-chave** com análise de custo/benefício e alternativas.
4. Entregue um parecer estruturado (formato na seção 5).

### 3) Arquivos e comandos sugeridos para investigar

Leia ao menos: `app.py`, `main.py`, `constants.py`, `common.py`, `view.py`,
`resters.py`, `requesterfactory.py`, `zmb_labels.py`, `language/codes_ptBR.tsv`,
`search/logic.py`, `search/util.py`, `search/view.py`, `search/common.py`,
`search/subviews/*.py`, `callbacks/*.py`, `extract/*.py`, `about/*.py`, `journals/*.py`,
`requirements.txt`, `app.yaml`, `Dockerfile`, `Procfile`, `runtime.txt`, `setup.py`,
`.gitignore`, e o histórico (`git log --oneline --stat`). Verifique também se `.env` está
versionado (`git ls-files | grep -i env`) **sem imprimir seu conteúdo**.

### 4) Perguntas/pontos que EXIGEM ceticismo (não se limite a eles)

**Premissas não verificadas (as mais importantes):**
- **Contrato da API.** O plano (§5) propõe um shape de resposta para `POST /entries/`
  (título, fonte, `url_original`, data, `trecho`, `destaques`, `score`, `entidades`), mas
  **ninguém observou um payload real** — foi inferido de docstrings. O backend é WIP.
  Investigue em `resters.py` o que os endpoints realmente prometem (`/entries/`,
  `stats/entities`, `stats/summary`, `/stats/journals`, `/stats`, `/search/`) e aponte:
  o produto "buscador tradicional" **depende** de campos que talvez a API **não forneça**
  (URL da fonte, data, ranking/score, snippet com realce, paginação/`offset`, contagens de
  faceta). Onde estão os riscos se esses campos não existirem?
- **Rewrite vs. evolução incremental.** Abandonar Dash e reescrever em Next.js é
  justificável? Compare com evoluir o app Dash (menor esforço, um só ecossistema). Quais
  premissas tornam o rewrite a escolha certa ou errada (tamanho do time, skills, prazo,
  necessidade de SEO/SSR, complexidade de UI)? O plano superestima ou subestima o esforço?
- **BFF/Next.js** é mesmo necessário para esconder a `x-api-key`, ou há alternativa mais
  simples? Há armadilhas (latência, cache, SSR + dados autenticados, custo)?
- **A tese da "rigidez".** O plano diz que a barra de busca é um DSL e que os resultados
  são tabelas de contagem (não matérias). Confirme no código (`search/util.py::parse_search_box`,
  `search/subviews/entities.py`). Isso está correto? O plano exagera ou simplifica algo?
- **Perda de valor.** Ao priorizar "busca tradicional", o plano corre o risco de
  **descartar** o diferencial analítico/interpretativo (que pode ser o real propósito
  acadêmico)? A camada de "insights" está bem posicionada ou é um paliativo?

**Segurança e privacidade (valide e amplie a §11 do plano):**
- Confirme o **segredo vazado** (`.env` commitado com `ZUMBI_API_KEY`) e avalie se as ações
  propostas (rotação, `git rm --cached`, `.gitignore`, reescrita de histórico) estão
  corretas e completas. Falta algo?
- **Dependências desatualizadas / CVEs** (Flask 2.1.1, Werkzeug 2.1.1, Jinja2 3.1.1,
  requests 2.22.0, urllib3 1.25.8, PyJWT 1.7.1, Dash 2.3.1 — confirme no `requirements.txt`).
  Quais têm CVEs relevantes? Há mais superfícies (ex.: `requesterfactory.py`, uso de
  `PyJWT`, credenciais `ELASTIC_*` em `constants.py`)?
- **XSS** ao renderizar trecho/realce; **SSRF** no BFF; **links de saída** (`noopener`,
  `noreferrer` vs. envio de referrer à imprensa, validação de esquema de URL).
- **LGPD / dado sensível:** o domínio envolve **raça/etnia** e **pessoas nomeadas**. O
  plano trata base legal, minimização, direito de remoção e o risco de a camada de insights
  **criar perfis**? Falta algo relevante para o contexto brasileiro/acadêmico (PUC-SP)?

**Outros pontos cegos frequentes (verifique se o plano os cobre):**
- Direitos autorais do conteúdo de imprensa (quanto de texto exibir; o `/entries/` retorna
  "abstracts" — de que tamanho?).
- Tensão **SEO x não roubar tráfego** (indexar páginas do Zumbi pode competir com os
  veículos). O mecanismo de "só trecho + link" realmente evita isso?
- Qualidade e **transparência/incerteza do modelo** (rótulos errados minam a confiança de
  uma ferramenta que se vende como "medida").
- Performance/escala (paginação, autocomplete, agregações), custo de hospedagem,
  **observabilidade/monitoramento**, acessibilidade (a11y), i18n (pt-BR), **estratégia de
  testes** para o novo frontend, e **rollout/migração** (o app Dash sai do ar? coexistência?).
- Consistência interna do plano e do código: a **taxonomia** está triplicada
  (`zmb_labels.py` vs `constants.py::entity_shortcode_map` vs `language/codes_ptBR.tsv`) —
  confirme e diga se a proposta de unificação é suficiente. Há inconsistências de código
  (ex.: bug em `resters.py::_make_request` referenciando `response` inexistente no
  `except`)? Procure outros.

### 5) Formato de saída (obrigatório)

Entregue, nesta ordem:

1. **Veredito executivo** — uma de: `PROSSEGUIR`, `PROSSEGUIR COM MUDANÇAS`, ou
   `REPENSAR` — com 3–5 linhas de justificativa.
2. **Correções factuais** — tabela: *afirmação do plano* → *evidência (`arquivo:linha`)* →
   *correção*. Foque nas divergências entre o código e a §2 do plano.
3. **Pontos cegos / omissões** — o que o plano **não** considerou (com impacto).
4. **Riscos priorizados** — tabela: *risco* → *severidade (Alta/Média/Baixa)* →
   *probabilidade* → *mitigação*. Ordene por severidade×probabilidade.
5. **Desafios às decisões-chave** — para cada uma (rewrite Next.js, BFF, buscador
   tradicional, contrato de API): *premissa* → *quando ela falha* → *alternativa a
   considerar*.
6. **Perguntas em aberto para o humano** — o que precisa ser respondido/validado (ex.: com
   o time do backend) **antes** de executar.
7. **Quick wins** — o que fazer primeiro, com maior retorno e menor risco.

### 6) Regras

- Seja **independente e cético**: aponte explicitamente onde **discorda** do plano — e
  também onde ele **acerta** (para calibrar). Não faça "rubber-stamp".
- **Evidência sempre**: `arquivo:linha`. Distinga claramente **fato verificado no código**
  de **inferência sua**.
- Se algo não puder ser verificado sem o backend real ou sem um payload de exemplo,
  **diga isso** e marque como "a confirmar com o time", em vez de assumir.
- Somente-leitura. Sem segredos no output. Sem chamadas à API real.
