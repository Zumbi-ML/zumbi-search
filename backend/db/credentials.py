import ssl as _ssl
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


def get_engine(config=None):
    cfg = config or get_config()
    url = URL.create(
        "mysql+pymysql",
        username=cfg.db_user,
        password=cfg.db_pwd,  # URL.create faz o encode de caracteres especiais
        host=cfg.db_host,
        database=cfg.db_name,
    )
    return create_engine(url, echo=cfg.db_debug_mode, connect_args=_connect_args(cfg))


def get_session(config=None):
    return sessionmaker(bind=get_engine(config))()
