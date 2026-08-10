from datetime import date
from db.search_service import SearchService


def test_search_returns_ranked_hits_with_fields(session, add_article):
    add_article(
        "h1", "Cotas raciais nas universidades",
        "Debate sobre cotas raciais e racismo estrutural nas universidades brasileiras.",
        site_name="Folha", published_time=date(2022, 8, 29),
        entities={"people": ["Fulano de Tal"], "cities": ["São Paulo"]},
    )
    add_article(
        "h2", "Futebol e o clássico regional",
        "Partida de futebol sem relação com o tema principal.",
        site_name="Placar", published_time=date(2020, 1, 1),
    )

    res = SearchService(session=session).search("racismo cotas", limit=10)

    assert res["total"] >= 1
    hit = next(h for h in res["hits"] if h["hashed_url"] == "h1")
    assert hit["title"].startswith("Cotas")
    assert hit["site_name"] == "Folha"
    assert hit["published_time"] == "2022-08-29"
    assert hit["score"] > 0
    assert "cotas" in hit["snippet"].lower() or "racismo" in hit["snippet"].lower()
    assert "Fulano de Tal" in hit["entities"]["people"]
    assert "São Paulo" in hit["entities"]["cities"]


def test_search_pagination(session, add_article):
    for i in range(3):
        add_article(f"p{i}", f"racismo {i}", f"texto sobre racismo, edição {i}")

    p0 = SearchService(session=session).search("racismo", limit=1, offset=0)
    p1 = SearchService(session=session).search("racismo", limit=1, offset=1)

    assert p0["total"] == 3
    assert len(p0["hits"]) == 1 and len(p1["hits"]) == 1
    assert p0["hits"][0]["hashed_url"] != p1["hits"][0]["hashed_url"]


def test_search_empty_query_returns_nothing(session):
    res = SearchService(session=session).search("   ")
    assert res == {"total": 0, "limit": 20, "offset": 0, "hits": []}


def test_search_limit_is_capped(session, add_article):
    add_article("c1", "racismo", "texto sobre racismo")
    res = SearchService(session=session).search("racismo", limit=999)
    assert res["limit"] == 50  # _MAX_LIMIT
