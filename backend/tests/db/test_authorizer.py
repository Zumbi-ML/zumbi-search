from db.authorizer import Authorizer
from db.tables.tb_definitions import TableUsers
from hasher import hash_api_key


def test_hash_api_key_deterministic_and_not_plaintext():
    key = "minha-chave-secreta"
    assert hash_api_key(key) == hash_api_key(key)
    assert hash_api_key(key) != key
    assert len(hash_api_key(key)) == 64  # sha256 hex


def test_is_api_key_valid(session):
    key = "chave-de-teste-123"
    # o banco guarda apenas o HASH da chave
    session.add(TableUsers(code="t", name="tester", api_key=hash_api_key(key), perm_level=0))
    session.commit()

    authz = Authorizer(session=session)
    assert authz.is_api_key_valid(key) is True
    assert authz.is_api_key_valid("chave-errada") is False
    assert authz.is_api_key_valid(None) is False
    assert authz.is_api_key_valid("") is False


def test_plaintext_key_is_not_stored(session):
    key = "outra-chave"
    session.add(TableUsers(code="u", name="u", api_key=hash_api_key(key), perm_level=0))
    session.commit()
    stored = session.query(TableUsers).filter(TableUsers.code == "u").one().api_key
    assert stored != key  # nunca em texto puro
    assert stored == hash_api_key(key)
