from db.search_service import SearchService, ENTITY_TABLES
from db.stats_service import StatsService
from db.article_service import ArticleService

# Caracteriza a coerência do mapeamento de entidades entre os serviços.
# R1/R2 (registry único + searcher parametrizado) devem preservar isto.

ALL_LABELS = list(ENTITY_TABLES.keys())  # as 14 labels canônicas de hoje


def test_all_entity_types_flow_through_services(session, add_article):
    entities = {label: [f"ent_{label}"] for label in ALL_LABELS}
    add_article("all1", "Título", "racismo estrutural", entities=entities)

    # a busca devolve todas as categorias de entidade da matéria
    hit = SearchService(session=session).search("racismo")["hits"][0]
    assert set(hit["entities"].keys()) == set(ALL_LABELS)
    for label in ALL_LABELS:
        assert hit["entities"][label] == [f"ent_{label}"]

    # stats conta todas as categorias, cada uma com o nome semeado
    freq = StatsService(session=session).count_ents_by_freq(topk=10)
    assert set(freq.keys()) == set(ALL_LABELS)
    for label in ALL_LABELS:
        counts = {d["name"]: d["count"] for d in freq[label]}
        assert counts.get(f"ent_{label}") == 1

    # busca por critério de entidade encontra a matéria
    res = ArticleService(session=session).get_articles_by_criteria({"people": ["ent_people"]})
    assert "all1" in res
    assert res["all1"]["people"] == ["ent_people"]
