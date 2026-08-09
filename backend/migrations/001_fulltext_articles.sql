-- Índice FULLTEXT para busca textual em título + conteúdo das matérias.
-- Requer InnoDB (MySQL 5.6+; usamos MySQL 8). Não-destrutivo.
ALTER TABLE tb_articles ADD FULLTEXT INDEX ft_article (title, content);
