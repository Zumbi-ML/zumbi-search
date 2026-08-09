# Prompt para o Codex — visão de design (2ª opinião) da interface do Zumbi

> **Como usar:** rode o Codex na raiz do repo (`/home/jeff/Documentos/dev/zumbi/web`) e cole
> o bloco "PROMPT" abaixo. Alvo: uma **direção de arte** independente que deixe a interface
> **mais minimalista e com menos texto**, **mantendo** a identidade já aprovada e o
> tratamento dos **chips de entidade**.
>
> Materiais para o Codex ler:
> - Protótipo atual (HTML/CSS/JS autocontido): [`_history/prototipo-01.html`](prototipo-01.html)
> - Referência visual aprovada (tema escuro vinho + laranja): `assets/Dark-Theme-Websites-Design-Example-Ventriloc-Data-Solutions.png`
> - Contexto de produto/dados: [`04-contrato-api-real.md`](04-contrato-api-real.md) e [`01-plano-de-evolucao.md`](01-plano-de-evolucao.md)

---

## PROMPT

Você é **diretor(a) de arte** de um estúdio conhecido por identidades sob medida, dando uma
**segunda opinião independente e opinativa** sobre o design de uma interface de busca. Seu
objetivo **não** é reinventar a identidade (ela já foi aprovada), e sim **elevá-la**: deixá-la
**mais minimalista, com menos texto e mais respiro**, mantendo personalidade. Seja específico
e crítico; aponte onde o design atual está genérico, poluído ou verboso, sempre citando
elementos concretos do protótipo.

Trabalhe em **modo leitura** para análise; se for gerar uma proposta em código, entregue um
**arquivo HTML autocontido** (ver restrições). Responda em **português (pt-BR)**.

### 1) Contexto

- **Zumbi** é um **buscador de matérias da imprensa brasileira sobre a população negra**.
  Fluxo central: *buscar → ler um trecho → ir à fonte original* (para **não** competir com o
  tráfego da imprensa). Há uma camada interpretativa: **entidades reconhecidas por um modelo**
  (pessoas, cidades, movimentos, organizações, países, obras…).
- **Acervo real:** 5.389 matérias (2011–2022); veículos dominados por **Folha** e **Estadão**;
  entidades **não normalizadas** (ex.: "Bolsonaro" e "Jair Bolsonaro" contam separado); ~46%
  sem data. Use **conteúdo real** (títulos/veículos plausíveis do corpus), nunca lorem ipsum.

### 2) Identidade a MANTER (não reinventar)

- **Mundo escuro comprometido** (tema único, não claro/escuro): fundo **vinho/oxblood**
  (`#2A100C`), acento **ember/laranja** (`#F2622E`) usado com parcimônia, texto creme
  (`#F4E7DD`), neutro quente enviesado ao acento (`#C6A292`).
- **Tipografia:** serifada editorial (Georgia — evoca imprensa/arquivo) para display/ênfase;
  **sans** do sistema para corpo; **mono** com `tabular-nums` para dados/contagens.
- ⭐ **MANTER o tratamento dos chips de entidade** (ponto colorido por categoria + rótulo). O
  cliente gosta desse elemento — refine sutilmente se quiser, mas preserve a ideia.

### 3) O problema a resolver (o brief)

O cliente disse: *"gostei do tom geral, mas podemos deixar mais minimalista — tem muito
texto."* Traduza isso em decisões de design. **Alvos concretos de redução no protótipo atual:**
- **Home:** eyebrow ("Buscador analítico de imprensa") + manchete + subtítulo ("Pesquise
  milhares de matérias…") + 6 chips de exemplo + faixa de 4 estatísticas + rodapé de 2 linhas.
  Provavelmente há **redundância e texto explicativo demais**. O que cortar? O que o
  **espaço em branco** pode dizer no lugar?
- **Resultados:** meta do card, comprimento do **trecho**, rótulos das facetas, microcópia.
- **Gaveta de detalhe:** corpo + bloco "Por que apareceu" + rótulo "Entidades reconhecidas".
- **Cromo geral:** pílula "protótipo · dados ilustrativos", rodapé, textos de ajuda.

### 4) O que entregar

1. **Crítica objetiva** do `prototipo-01.html` — onde está verboso, poluído, com hierarquia
   fraca ou "cara de template". Cite elementos/linhas.
2. **Direção de arte refinada** (tokens): paleta (partindo da atual), **escala tipográfica**
   e pesos, **ritmo de espaçamento** (base 4/8?), grid, **densidade**, e uso de **motion** com
   moderação. Justifique cada escolha ligando ao assunto (imprensa/arquivo/Zumbi).
3. **Minimalismo tela a tela** — Home, Resultados, Card, Gaveta, Chips — dizendo
   **exatamente** que texto cortar/encurtar, o que remover e o que deixar o respiro carregar.
   Menos é mais, mas **minimalismo ≠ vazio**: precisão em espaço, tipo e detalhe.
4. **Um movimento estético ousado** (um só) que diferencie de um "dashboard escuro genérico"
   — algo enraizado no assunto, não decorativo.
5. **Opcional, bem-vindo:** uma **nova versão em HTML autocontido** aplicando tudo (mesmas
   restrições da seção 5), para comparação lado a lado com o protótipo atual.

### 5) Restrições (obrigatórias)

- **Autocontido:** o ambiente de publicação bloqueia recursos externos (CSP) — **sem** URL de
  webfont/CDN. Use fontes do sistema **ou** `@font-face` via `data:` URI. Todo CSS/JS inline.
- **Acessibilidade:** contraste legível sobre o fundo escuro, `:focus-visible` visível,
  respeitar `prefers-reduced-motion`.
- **Responsivo:** nada de scroll horizontal no corpo; conteúdo largo rola no próprio container.
- **Sem impersonação:** é a interface do **próprio Zumbi**; citar veículos (Folha, Estadão) e
  linkar para os sites deles é atribuição legítima — não imitar a marca de terceiros.
- **Identidade preservada:** manter o mundo escuro vinho+ember e o tratamento dos chips.
- **Evitar clichês de "design gerado por IA"** (creme + serifada + terracota; tudo
  centralizado; `rounded-lg` em tudo; barra de acento em card arredondado). O vinho+ember
  escuro **é uma escolha do cliente** — mantenha; a economia deve vir do resto.

### 6) Formato de saída

1. **Veredito de direção** (1 parágrafo): qual é a tese visual refinada.
2. **Crítica** (lista, citando o protótipo).
3. **Tokens** (cor/tipo/espaço/motion) — prontos para virar CSS `:root`.
4. **Redesign tela a tela** com os **cortes de texto específicos**.
5. **O movimento ousado** (com justificativa).
6. **(Opcional)** o HTML autocontido da nova versão.

Seja independente: aponte onde discorda das escolhas atuais **e** onde elas já acertam.
