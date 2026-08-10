# encoding: utf-8
"""
Harness de testes: cria um banco `zumbi_db_test` do zero com o esquema atual
(+ índice FULLTEXT) e oferece fixtures de sessão e de seed.
"""
from datetime import date

import pytest
from sqlalchemy import create_engine, text
from sqlalchemy.engine import URL
from sqlalchemy.orm import sessionmaker

from utils import get_property
from db.credentials import _connect_args
from db.tables.tb_definitions import Base, TableArticles
from db.entities import TABLE_BY_LABEL as _ENTITY_TABLES

_USER = get_property("db_user")
_PWD = get_property("db_pwd")
_HOST = get_property("db_host")
_TEST_DB = get_property("db_name") + "_test"
_TEST_URL = URL.create("mysql+pymysql", username=_USER, password=_PWD, host=_HOST, database=_TEST_DB)
_SERVER_URL = URL.create("mysql+pymysql", username=_USER, password=_PWD, host=_HOST)

@pytest.fixture(scope="session")
def engine():
    server = create_engine(_SERVER_URL, connect_args=_connect_args(), isolation_level="AUTOCOMMIT")
    with server.connect() as conn:
        conn.execute(text(f"DROP DATABASE IF EXISTS {_TEST_DB}"))
        conn.execute(text(f"CREATE DATABASE {_TEST_DB} CHARACTER SET utf8mb4"))
    eng = create_engine(_TEST_URL, connect_args=_connect_args())
    Base.metadata.create_all(eng)
    with eng.begin() as conn:
        conn.execute(text("ALTER TABLE tb_articles ADD FULLTEXT INDEX ft_article (title, content)"))
    yield eng
    eng.dispose()
    with server.connect() as conn:
        conn.execute(text(f"DROP DATABASE IF EXISTS {_TEST_DB}"))
    server.dispose()


def _truncate_all(engine):
    with engine.begin() as conn:
        conn.execute(text("SET FOREIGN_KEY_CHECKS=0"))
        for table in reversed(Base.metadata.sorted_tables):
            conn.execute(text(f"DELETE FROM {table.name}"))
        conn.execute(text("SET FOREIGN_KEY_CHECKS=1"))


@pytest.fixture
def session(engine):
    _truncate_all(engine)  # isola cada teste
    s = sessionmaker(bind=engine)()
    yield s
    s.rollback()
    s.close()


@pytest.fixture
def add_article(session):
    """Insere um artigo + entidades e comita (para o FULLTEXT enxergar)."""
    def _add(hashed_url, title, content, site_name="Veículo", published_time=None,
             authors=None, entities=None, url=None):
        session.add(TableArticles(
            hashed_url=hashed_url, url=url or f"https://exemplo.test/{hashed_url}",
            content=content, title=title, site_name=site_name, authors=authors,
            published_time=published_time, keywords=None, section=None, html=None,
            meta_data=None, miner="test", added=date.today(), last_modified=date.today(),
        ))
        for label, names in (entities or {}).items():
            cls = _ENTITY_TABLES[label]
            for name in names:
                row = cls()
                row.hashed_url = hashed_url
                row.name = name
                session.add(row)
        session.commit()
        return hashed_url
    return _add


@pytest.fixture
def http_client(engine, monkeypatch):
    """
    Client Flask apontando ao banco de teste (monkeypatch de get_session) com uma
    X-Api-Key válida semeada. Devolve (client, api_key).
    """
    import db.base_service as base_service
    from db.tables.tb_definitions import TableUsers
    from hasher import hash_api_key

    _truncate_all(engine)
    Session = sessionmaker(bind=engine)
    monkeypatch.setattr(base_service, "get_session", lambda: Session())

    key = "test-http-key"
    s = Session()
    s.add(TableUsers(code="http", name="http", api_key=hash_api_key(key), perm_level=0))
    s.commit()
    s.close()

    from api import app as flask_app
    flask_app.config["TESTING"] = True
    with flask_app.test_client() as client:
        yield client, key
