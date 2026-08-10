from datetime import date
from sqlalchemy.orm import sessionmaker
from db.tables.tb_definitions import TableArticles, TablePeople

# Caracterização do contrato consumido pelo BFF (apiProvider). Trava o shape
# de /api/v1/search/ para que a refatoração (R1/R2) não o altere sem querer.


def _seed(engine):
    s = sessionmaker(bind=engine)()
    s.add(TableArticles(
        hashed_url="hc1", url="https://exemplo.test/hc1",
        content="matéria sobre racismo e cotas raciais", title="Racismo em pauta",
        site_name="Folha", authors="Autor X", published_time=date(2021, 5, 25),
        keywords=None, section=None, html=None, meta_data=None, miner="test",
        added=date.today(), last_modified=date.today(),
    ))
    p = TablePeople()
    p.hashed_url = "hc1"
    p.name = "George Floyd"
    s.add(p)
    s.commit()
    s.close()


def test_search_response_shape(engine, http_client):
    client, key = http_client
    _seed(engine)

    resp = client.get("/api/v1/search/?q=racismo", headers={"X-Api-Key": key})
    assert resp.status_code == 200
    body = resp.get_json()

    assert set(body.keys()) == {"total", "limit", "offset", "hits"}
    assert body["limit"] == 20 and body["offset"] == 0
    assert isinstance(body["total"], int) and body["total"] >= 1

    hit = next(h for h in body["hits"] if h["hashed_url"] == "hc1")
    assert set(hit.keys()) == {
        "hashed_url", "url", "title", "site_name",
        "published_time", "authors", "snippet", "score", "entities",
    }
    assert hit["site_name"] == "Folha"
    assert hit["published_time"] == "2021-05-25"
    assert "George Floyd" in hit["entities"]["people"]


def test_search_requires_key(http_client):
    client, _ = http_client
    assert client.get("/api/v1/search/?q=racismo").status_code == 401
