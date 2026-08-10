from responder import json_response


def test_default_data_is_a_fresh_list():
    r1 = json_response(200, message="ok")
    r1["data"].append("x")
    r2 = json_response(200, message="ok")
    assert r2["data"] == []  # não vaza estado entre chamadas (sem default mutável)


def test_shape():
    assert json_response(200, data=[1, 2], message="ok") == {
        "data": [1, 2],
        "message": "ok",
        "status_code": 200,
    }
