# Zumbi — segunda opinião de direção de arte

## Veredito de direção

O Zumbi deve parecer menos um dashboard que explica suas funções e mais um **índice editorial vivo**: uma busca dominante, resultados compostos como chamadas de jornal e a leitura do modelo presente nos chips — nunca em competição com a matéria. A identidade vinho + ember já tem caráter e deve ficar; o salto de qualidade vem de retirar caixas, pílulas e microcópias, deslocar a composição para uma assimetria editorial e deixar tipo, linha e espaço criarem hierarquia. A palavra-chave é **contenção**: ember marca ação e ocorrência; creme sustenta leitura; o restante recua.

## Crítica objetiva do protótipo atual

### O que já acerta

- A paleta em `:root` e a separação serif/sans/mono (`prototipo-01.html`, linhas 2–31) traduzem arquivo, imprensa e dado sem parecer institucional demais.
- Os chips de entidade (linhas 150–153 e 387–391) são o componente mais próprio do sistema. O ponto colorido cria taxonomia sem transformar cada categoria numa etiqueta berrante.
- O fluxo card → gaveta → fonte (linhas 427–455) mantém o compromisso de devolver tráfego ao veículo e torna a camada interpretativa secundária.
- Contraste, `:focus-visible` e `prefers-reduced-motion` já aparecem como decisões de base (linhas 188–195), não como remendo.

### Onde perde força

- **A home diz a mesma coisa três vezes.** “Buscador analítico de imprensa”, “Como a imprensa fala…” e “Pesquise milhares…” (linhas 218–220) disputam o papel de introdução. O primeiro é uma categoria interna; o terceiro narra um fluxo que a barra já demonstra.
- **Os seis exemplos parecem uma segunda navegação.** A fileira das linhas 230–237 compete com a busca e torna o primeiro quadro mais ocupado. Um único exemplo discreto no placeholder ensina o suficiente.
- **A faixa de quatro estatísticas vira widget de dashboard.** O contêiner arredondado e compartimentado (linhas 98–103 e 239–244) dá o mesmo peso a números de relevância desigual. “14 tipos de entidade” é detalhe de sistema; “34+ veículos” sugere precisão que o corpus real não garante como mensagem principal.
- **O cromo é provisório demais.** A pílula “protótipo · dados ilustrativos” (linhas 67–68 e 212) e o rodapé em duas sentenças (linhas 296–299) fazem o usuário ler bastidores. Em demonstração, a ressalva pode ser uma nota pequena fora da navegação; no produto, deve desaparecer.
- **A navegação promete áreas que o protótipo não entrega.** “Análises” e “Sobre o acervo” (linhas 207–211) parecem rotas ativas, mas não têm destino. Isso enfraquece confiança e adiciona ruído acima da tarefa principal.
- **Resultados são uma coleção de caixas semelhantes.** Fundo, borda, raio e hover em cada card (linhas 139–156) repetem o vocabulário de um kit de UI. Uma lista editorial separada por fios finos seria mais própria e mais densa sem parecer apertada.
- **Há metadado demais no mesmo plano.** Veículo, data, título, trecho, vários chips e CTA em pílula (linhas 428–433) criam seis focos. O veículo e a data podem formar uma linha curta; o CTA pode ser um link textual fixo no canto.
- **A faceta é longa e sempre aberta.** Três blocos persistentes (linhas 261–280) tomam 248 px antes de provar valor. Em 5.389 itens, filtros importam, mas devem abrir sob demanda e mostrar primeiro só veículo/período; entidades não normalizadas tornam listas de pessoas especialmente ruidosas.
- **A gaveta repete e justifica demais.** O texto acrescentado “A reportagem completa segue…” (linha 451), o bloco “Por que apareceu” (452) e “Entidades reconhecidas pelo modelo” (310) explicam três vezes a relação entre busca, trecho e modelo. “Correspondência” e os chips bastam.
- **Os arcos são agradáveis, mas genéricos.** O comentário os chama de “archival arcs” (linhas 49–53), porém a forma não remete especificamente a imprensa, arquivo ou população negra. É decoração de fundo, não linguagem proprietária.

## Tokens prontos para CSS

```css
:root {
  /* cor — o ember só aparece em ação, match e marca */
  --ink: #210b08;
  --ground: #2a100c;
  --surface: #32140f;
  --surface-raised: #3a1811;
  --cream: #f4e7dd;
  --muted: #c6a292;
  --quiet: #9b7768;
  --ember: #f2622e;
  --ember-hover: #ff7844;
  --rule: rgba(244, 231, 221, .13);
  --rule-hot: rgba(242, 98, 46, .38);

  --entity-person: #e8a27a;
  --entity-movement: #e0713f;
  --entity-place: #c79a78;
  --entity-org: #8fb0a4;
  --entity-country: #b598b8;
  --entity-work: #cba75e;
  --entity-education: #9fb07e;

  --serif: Georgia, "Iowan Old Style", "Palatino Linotype", serif;
  --sans: system-ui, -apple-system, "Segoe UI", sans-serif;
  --mono: ui-monospace, "SFMono-Regular", Menlo, monospace;

  --text-xs: .75rem;
  --text-sm: .875rem;
  --text-base: 1rem;
  --text-lead: clamp(1.125rem, 1.4vw, 1.3rem);
  --text-title: clamp(1.35rem, 2vw, 1.75rem);
  --text-display: clamp(3.25rem, 8vw, 7.5rem);

  --space-1: .25rem;
  --space-2: .5rem;
  --space-3: .75rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-12: 3rem;
  --space-16: 4rem;
  --space-24: 6rem;

  --content: 76rem;
  --reading: 45rem;
  --ease-out: cubic-bezier(.2, .7, .2, 1);
  --fast: 140ms;
  --slow: 320ms;
}
```

- **Tipo:** display serifado, títulos de matéria serifados e interface sans. Mono fica restrito a contagens, datas compactas e índices; usar mono em todo rótulo transforma arquivo em terminal.
- **Peso:** 400 domina; 600 apenas em ação e estado ativo. O contraste deve nascer de escala e família, não de negrito recorrente.
- **Ritmo:** base de 4 px, com intervalos principais de 8/16/24/32/48/64/96. O espaço de 96 px na home é conteúdo: ele dá solenidade sem precisar de mais uma frase.
- **Grid:** 12 colunas, largura máxima de 1216 px. Home ocupa 9 colunas e começa na coluna 2; resultados usam 2 colunas para filtros recolhíveis e 8 para leitura. O desalinhamento controlado evita o “hero centralizado de template”.
- **Densidade:** home rarefeita; lista compacta. Resultados ganham separadores, não cartões. Trecho limitado a duas ou três linhas; no mobile, duas.
- **Motion:** entrada única de 320 ms com 8 px de deslocamento; hover de 140 ms sem salto físico dos cards. Gaveta em 240–320 ms. Nenhum placeholder rotativo: movimento em campo vazio parece anúncio e prejudica previsibilidade. Em `prefers-reduced-motion`, tudo é imediato.

## Redesign tela a tela

### Home

- Cortar **“Buscador analítico de imprensa”**.
- Trocar a manchete por **“Imprensa, raça e memória.”** O verbo buscar já está no campo; a frase cria território, não tutorial.
- Cortar **“Pesquise milhares de matérias…”** por inteiro.
- Manter um placeholder fixo: **“Busque por tema, pessoa ou lugar”**. A dica vira parte do controle e não uma legenda concorrente.
- Remover os seis chips de exemplo. Se a pesquisa precisar de onboarding, mostrar só **“Ex.: Marielle Franco”** abaixo do campo, sem contorno.
- Reduzir as quatro estatísticas a uma linha: **“5.389 matérias · 2011—2022”**. O corpus e o recorte temporal são o que orienta a leitura. Retirar “34+ veículos” e “14 tipos”.
- Navegação: marca à esquerda; **“Acervo”** e **“Sobre”** à direita apenas quando houver rotas reais. Remover a pílula de protótipo.

### Resultados

- Cabeçalho: **“8 resultados para racismo”** vira **“8 — racismo”**; o contexto de “resultados” já é dado pela tela.
- Ordenação vira um seletor textual **“Relevância / Data”**, sem cápsula externa.
- Filtros aparecem como **“Filtros 2”** e abrem uma coluna/painel. Em desktop amplo, ficam visíveis; no mobile, gaveta. Usar **“Data”**, não “Período”, e **“Fonte”**, não “Veículo”, para leitura mais imediata.
- Oferecer **“Sem data”** explicitamente: ~46% do acervo não tem `published_time`; esconder essa condição falsearia a leitura.
- Pessoas só entram como filtro depois de busca/autocomplete ou sob “Entidades”; evitar uma lista global com “Bolsonaro” e “Jair Bolsonaro” como se fossem pessoas distintas.
- Estado vazio: **“Nada por aqui. Remova um filtro.”** A interface não precisa sugerir “afrouxar o período ou veículo” sem saber qual filtro bloqueou.

### Card de matéria

- Linha meta: **“FOLHA DE S.PAULO · 19 AGO 2021”**; autor só aparece quando existir e sob demanda. Datas desconhecidas mostram **“SEM DATA”**, sem data de coleta mascarada.
- Título em Georgia, 24–28 px, peso 400. Não balancear todas as linhas artificialmente numa lista; borda de leitura consistente é mais editorial.
- Trecho de 220–280 caracteres, recortado ao redor do termo e limitado visualmente a 2–3 linhas. Sem frase institucional anexada.
- Ember destaca o termo com sublinhado/bloco baixo, não um retângulo arredondado em cada ocorrência.
- Mostrar no máximo três chips e **“+2”**. A lista completa vive no detalhe.
- Trocar a pílula **“Ler no site original ↗”** por **“Abrir fonte ↗”** como link textual. No detalhe, o CTA pode ser apenas **“Ler na Folha ↗”**.
- Remover fundo individual, raio de 14 px e elevação no hover. Um fio horizontal e a mudança sutil do título para ember bastam.

### Gaveta

- Cabeçalho: veículo + data; título; trecho maior de 3–5 parágrafos no máximo, se o contrato permitir. Nunca reproduzir a matéria integral.
- Cortar a sentença **“A reportagem completa segue…”**. A CTA “Ler na fonte” comunica o limite.
- Trocar **“Por que apareceu”** por uma linha compacta: **“Correspondência — ‘racismo’ no título e no trecho”**. Não exibir afirmações como “mais citada no acervo” sem cálculo e contexto.
- Trocar **“Entidades reconhecidas pelo modelo”** por **“Entidades”**. Um ícone/info acessível pode explicar NER sob demanda.
- CTA específico: **“Ler na BBC ↗”**, **“Ler no Estadão ↗”**. Atribuição deixa de ser texto auxiliar e vira ação.

### Chips

- Preservar ponto + rótulo e a paleta categórica.
- Reduzir padding e retirar fundo escuro interno; borda quente com baixa opacidade basta.
- O ponto é a única parte com cor categórica. Texto permanece neutro para não criar confete visual.
- Tooltip/foco revela a categoria: **“Pessoa: George Floyd”**. No corpo visível, mostrar só **“George Floyd”**.
- Chips de filtro selecionados ganham um pequeno `×`; chips informativos não parecem botões.

## Um movimento ousado: a margem de arquivo

O único gesto proprietário é uma **linha vertical ember, fina e contínua, que funciona como margem de arquivo**. Na home ela atravessa silenciosamente o quadro e ancora a manchete; nos resultados, vira o eixo onde os itens recebem números monoespaçados (`001`, `002`, `003`). Na gaveta, ela marca a ocorrência que levou ao resultado. A referência é dupla: margem de revisão de jornal e sistema de catalogação de arquivo. Não é textura, ilustração ou ornamento solto; organiza conteúdo, reaparece funcionalmente e substitui os arcos genéricos. Todo o resto permanece contido.

## Protótipo aplicado

A proposta navegável e autocontida está em [`prototipo-02-codex.html`](prototipo-02-codex.html). Ela usa dados ilustrativos plausíveis do corpus e sinaliza isso numa nota discreta, fora do cromo principal.
