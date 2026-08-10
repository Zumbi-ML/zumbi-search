from db.stats_service import StatsService


def test_count_ents_by_freq(session, add_article):
    add_article("s1", "t1", "c1",
                entities={"people": ["Marielle Franco"], "movements": ["Black Lives Matter"]})
    add_article("s2", "t2", "c2", entities={"people": ["Marielle Franco"]})

    res = StatsService(session=session).count_ents_by_freq(topk=10)

    people = {d["name"]: d["count"] for d in res["people"]}
    assert people.get("Marielle Franco") == 2

    movements = {d["name"]: d["count"] for d in res["movements"]}
    assert movements.get("Black Lives Matter") == 1


def test_count_entities_by_criteria(session, add_article):
    add_article("s3", "t3", "c3", entities={"cities": ["São Paulo"]})
    # count_entities recebe valores string (como vêm do reqparse: ?cities=São Paulo)
    res = StatsService(session=session).count_entities({"cities": "São Paulo"})
    cities = {d["name"]: d["count"] for d in res["cities"]}
    assert cities.get("São Paulo") == 1
