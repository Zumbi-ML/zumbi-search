from db.tb_searchers.searchers import ArticlesSearcher


def test_articles_searcher_empty_returns_empty_dict(session):
    # sem artigo com esse hash: não pode dar IndexError; retorna {}
    assert ArticlesSearcher(session).query("hash-inexistente") == {}
