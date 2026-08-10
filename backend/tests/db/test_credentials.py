from db.credentials import get_engine, _default_sessionmaker


def test_default_engine_is_reused():
    # a config padrão reusa o mesmo engine (pool), não cria um por chamada
    assert get_engine() is get_engine()


def test_default_sessionmaker_is_reused():
    assert _default_sessionmaker() is _default_sessionmaker()
