from db.article_service import ArticleService


def test_get_articles_by_criteria_matches_entity(session, add_article):
    add_article(
        "a1", "Título", "conteúdo qualquer",
        entities={"people": ["Marielle Franco"], "cities": ["Rio de Janeiro"]},
    )
    res = ArticleService(session=session).get_articles_by_criteria({"people": ["Marielle"]})
    assert "a1" in res
    assert "Marielle Franco" in res["a1"]["people"]
    # os metadados do artigo também vêm preenchidos
    assert res["a1"]["title"] == "Título"


def test_get_articles_by_criteria_no_match(session):
    res = ArticleService(session=session).get_articles_by_criteria({"people": ["Ninguém"]})
    assert res == {}


def test_persist_article_and_entities_roundtrip(session):
    # exercita o caminho de inserção (add_entities via registry, R1)
    article_map = {
        "hashed_url": "r1", "url": "https://exemplo.test/r1", "content": "texto",
        "published_time": None, "title": "T", "keywords": None, "section": None,
        "site_name": "Veículo", "authors": None, "html": None, "meta_data": None,
        "miner": "test",
        "entities": {"people": ["Alguém"], "cities": ["São Paulo"]},
    }
    with ArticleService(session=session, close_on_exit=False) as svc:
        svc.persist_article_n_entities(article_map)

    # get_articles_by_criteria devolve só as entidades do critério; consulto cada uma
    by_people = ArticleService(session=session).get_articles_by_criteria({"people": ["Alguém"]})
    assert "r1" in by_people and "Alguém" in by_people["r1"]["people"]

    by_city = ArticleService(session=session).get_articles_by_criteria({"cities": ["São Paulo"]})
    assert "r1" in by_city and "São Paulo" in by_city["r1"]["cities"]
