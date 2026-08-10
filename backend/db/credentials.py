import ssl as _ssl
from functools import lru_cache
from sqlalchemy import create_engine
from sqlalchemy.engine import URL
from sqlalchemy.orm import sessionmaker
from config import get_config


def _connect_args(config=None):
    """
    Argumentos de conexão do PyMySQL. Com db_ssl a conexão é cifrada (TLS):
    - com db_ca, o certificado do servidor é verificado;
    - senão, exige TLS sem verificar (dev local / autoassinado).
    """
    cfg = config or get_config()
    if not cfg.db_ssl:
        return {}
    if cfg.db_ca:
        return {"ssl": {"ca": cfg.db_ca}}
    ctx = _ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = _ssl.CERT_NONE
    return {"ssl": ctx}


def _build_engine(cfg):
    url = URL.create(
        "mysql+pymysql",
        username=cfg.db_user,
        password=cfg.db_pwd,  # URL.create faz o encode de caracteres especiais
        host=cfg.db_host,
        database=cfg.db_name,
    )
    return create_engine(
        url,
        echo=cfg.db_debug_mode,
        pool_pre_ping=True,  # descarta conexões obsoletas do pool
        connect_args=_connect_args(cfg),
    )


# Engine e sessionmaker únicos (reusados) para a config padrão -> o pool de
# conexões passa a ser aproveitado, em vez de criar um engine por chamada.
@lru_cache(maxsize=1)
def _default_engine():
    return _build_engine(get_config())


@lru_cache(maxsize=1)
def _default_sessionmaker():
    return sessionmaker(bind=_default_engine())


def get_engine(config=None):
    return _default_engine() if config is None else _build_engine(config)


def get_session(config=None):
    if config is None:
        return _default_sessionmaker()()
    return sessionmaker(bind=_build_engine(config))()
