import pytest
from api import app as flask_app


@pytest.fixture
def client():
    flask_app.config["TESTING"] = True
    with flask_app.test_client() as c:
        yield c


def test_index_is_public(client):
    assert client.get("/").status_code == 200


def test_search_requires_api_key(client):
    resp = client.get("/api/v1/search/?q=racismo")
    assert resp.status_code == 401


def test_stats_requires_api_key(client):
    resp = client.get("/api/v1/stats/summary")
    assert resp.status_code == 401
