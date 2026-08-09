import type { Article } from "./types";

// Dados ILUSTRATIVOS, no formato real de `tb_articles`, baseados no perfil do
// acervo (zumbi_db: 5.389 matérias, 2011–2022, sobre a população negra na
// imprensa brasileira). Serão substituídos por respostas reais da API/BFF.
export const MOCK_ARTICLES: Article[] = [
  {
    hashedUrl: "1d499da7e5a9a2514ff745d0963b8f4f",
    url: "https://www.bbc.com/portuguese",
    title:
      "Morte de George Floyd completa um ano e reacende debate sobre racismo",
    content:
      "O assassinato de George Floyd por um policial em Minneapolis levou milhões às ruas sob a bandeira do Black Lives Matter e teve forte eco no Brasil. Um ano depois, atos relembraram o caso e cobraram avanços contra o racismo.",
    publishedTime: "2021-05-25",
    siteName: "BBC News Brasil",
    authors: null,
    entities: [
      { name: "George Floyd", category: "person" },
      { name: "Black Lives Matter", category: "movement" },
      { name: "Estados Unidos", category: "country" },
    ],
  },
  {
    hashedUrl: "82ba8cd5118c5da56780d8f1647600bb",
    url: "https://www.estadao.com.br",
    title:
      "Um ano após morte de João Alberto, Carrefour fecha acordo de R$ 115 milhões",
    content:
      "O acordo prevê medidas de combate ao racismo após a morte de João Alberto Silveira Freitas, espancado em uma unidade do Carrefour em Porto Alegre, na véspera do Dia da Consciência Negra de 2020.",
    publishedTime: "2021-11-19",
    siteName: "Estadão",
    authors: null,
    entities: [
      { name: "João Alberto Silveira Freitas", category: "person" },
      { name: "Carrefour", category: "org" },
      { name: "Porto Alegre", category: "place" },
    ],
  },
  {
    hashedUrl: "2908fdad7fea7bf7fc70f4bd6f3f6722",
    url: "https://www.folha.uol.com.br",
    title: "Cliente negro diz ter sofrido racismo em restaurante de Léo Paixão",
    content:
      "O produtor cultural Elizeu da Silva Bianco registrou uma queixa de racismo após ser abordado em um dos restaurantes do chef Léo Paixão, em Belo Horizonte. O caso reacendeu o debate sobre discriminação em espaços de consumo.",
    publishedTime: "2021-08-19",
    siteName: "Folha de S.Paulo",
    authors: null,
    entities: [
      { name: "Léo Paixão", category: "person" },
      { name: "Belo Horizonte", category: "place" },
    ],
  },
  {
    hashedUrl: "04a218ae088165a58281ec10a0c67c1a",
    url: "https://g1.globo.com",
    title: "Cotas raciais nas universidades completam uma década de avanços",
    content:
      "Dez anos após a Lei de Cotas, pesquisadores avaliam o impacto da reserva de vagas para estudantes negros nas universidades públicas brasileiras e o desafio da permanência estudantil.",
    publishedTime: "2022-08-29",
    siteName: "G1",
    authors: null,
    entities: [
      { name: "USP", category: "education" },
      { name: "MEC", category: "org" },
      { name: "São Paulo", category: "place" },
    ],
  },
  {
    hashedUrl: "6afdfea8ed7f25cea862816d072e3b8a",
    url: "https://f5.folha.uol.com.br",
    title: "Após comentário racista, Ana Maria Braga diz que errou e pede desculpa",
    content:
      "A apresentadora se retratou ao vivo, pedindo desculpas por uma fala considerada racista no programa do dia anterior, após forte repercussão nas redes sociais.",
    publishedTime: "2020-06-02",
    siteName: "F5 · Folha",
    authors: null,
    entities: [
      { name: "Ana Maria Braga", category: "person" },
      { name: "Globo", category: "org" },
    ],
  },
  {
    hashedUrl: "9b0b838dadceeb5fb95bfffc3ac881ce",
    url: "https://oglobo.globo.com",
    title: "Marielle Franco: relembre a trajetória da vereadora do Rio",
    content:
      "Socióloga, feminista e defensora dos direitos humanos, Marielle Franco foi assassinada no Rio de Janeiro aos 38 anos, marcando a política brasileira e mobilizando movimentos por justiça.",
    publishedTime: "2018-03-15",
    siteName: "O Globo",
    authors: null,
    entities: [
      { name: "Marielle Franco", category: "person" },
      { name: "Rio de Janeiro", category: "place" },
    ],
  },
  {
    hashedUrl: "c70f4bd6f3f67222908fdad7fea7bf7f",
    url: "https://exame.com",
    title: "Marcas que usaram estereótipos racistas em sua publicidade",
    content:
      "Um levantamento mapeia campanhas que reforçaram estereótipos racistas ao longo de décadas no Brasil e no mundo, e como empresas passaram a rever suas marcas.",
    publishedTime: "2020-07-01",
    siteName: "Exame",
    authors: null,
    entities: [
      { name: "Aunt Jemima", category: "work" },
      { name: "Estados Unidos", category: "country" },
    ],
  },
  {
    hashedUrl: "780d8f1647600bb82ba8cd5118c5da56",
    url: "https://www.estadao.com.br",
    title: "PSG e Basaksehir deixam o campo após acusação de racismo na Champions",
    content:
      "Jogadores das duas equipes abandonaram a partida da Liga dos Campeões após um integrante da arbitragem ser acusado de racismo contra um auxiliar técnico de Camarões.",
    publishedTime: "2020-12-08",
    siteName: "Estadão",
    authors: null,
    entities: [
      { name: "PSG", category: "org" },
      { name: "França", category: "country" },
    ],
  },
];
