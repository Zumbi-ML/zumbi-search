import type { CategoryKey } from "./categories";

// Uma entidade reconhecida pelo modelo numa matéria.
export interface Entity {
  name: string;
  category: CategoryKey;
}

// Uma matéria. Os campos espelham `tb_articles` do backend (Zumbi-ML/zmbDB):
// hashed_url, url, title, content, published_time, site_name, authors.
// `entities` é a junção das tabelas de entidade (tb_people, tb_cities, ...).
export interface Article {
  hashedUrl: string;
  url: string; // link para a fonte original (destino do redirecionamento)
  title: string;
  content: string; // texto integral — usado para o trecho/snippet
  publishedTime: string | null; // "YYYY-MM-DD" (≈46% do acervo real não tem data)
  siteName: string; // veículo
  authors: string | null;
  entities: Entity[];
}
