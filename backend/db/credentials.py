import ssl as _ssl
from utils import get_property
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

DB_USER = get_property("db_user")
DB_PWD = get_property("db_pwd")
DB_HOST = get_property("db_host")
DB_NAME = get_property("db_name")
DB_DEBUG_MODE = get_property("db_debug_mode") == "True"
DB_SSL = get_property("db_ssl") == "True"
DB_CA = get_property("db_ca")  # caminho do CA (opcional)


def _connect_args():
    """
    Argumentos de conexão do PyMySQL. Com db_ssl=True a conexão é cifrada (TLS):
    - se db_ca estiver definido, o certificado do servidor é verificado;
    - senão, exige TLS sem verificar o certificado (dev local / autoassinado).
    """
    if not DB_SSL:
        return {}
    if DB_CA:
        return {"ssl": {"ca": DB_CA}}
    ctx = _ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = _ssl.CERT_NONE
    return {"ssl": ctx}


def get_engine(db_user=DB_USER, db_pwd=DB_PWD, db_host=DB_HOST, db_name=DB_NAME, db_debug_mode=DB_DEBUG_MODE):
    return create_engine(
        f"mysql+pymysql://{db_user}:{db_pwd}@{db_host}/{db_name}",
        echo=db_debug_mode,
        connect_args=_connect_args(),
    )


def get_session():
    engine = get_engine()
    Session = sessionmaker(bind=engine)
    return Session()
