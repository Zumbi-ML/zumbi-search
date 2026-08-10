# Erros usam um envelope consistente {"error": {"status", "message"}}.


def test_auth_401_uses_error_envelope(http_client):
    client, _ = http_client
    resp = client.get("/api/v1/search/?q=racismo")  # sem chave
    assert resp.status_code == 401
    body = resp.get_json()
    assert body["error"]["status"] == 401
    assert isinstance(body["error"]["message"], str)


def test_unknown_route_404_uses_error_envelope(http_client):
    client, key = http_client
    resp = client.get("/api/v1/rota-inexistente", headers={"X-Api-Key": key})
    assert resp.status_code == 404
    body = resp.get_json()
    assert body["error"]["status"] == 404
