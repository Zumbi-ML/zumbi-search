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
