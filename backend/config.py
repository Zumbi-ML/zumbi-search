# encoding: utf-8
"""
Configuração do backend, lida uma única vez do arquivo `.properties`.

Melhora sobre o `utils.get_property` antigo: caminho **independente do cwd**,
chaves casadas de forma **exata** (sem substring), **variáveis de ambiente**
`ZUMBI_<KEY>` sobrepondo o arquivo, e **validação** dos campos obrigatórios.
Mensagens de erro não incluem segredos.
"""
import os
from dataclasses import dataclass
from functools import lru_cache

_BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
_DEFAULT_PATH = os.environ.get(
    "ZUMBI_PROPERTIES", os.path.join(_BACKEND_DIR, ".properties")
)


def parse_properties(path=_DEFAULT_PATH):
    """Lê o `.properties` em um dict (key:value por linha; ignora vazias/comentários)."""
    props = {}
    if os.path.exists(path):
        with open(path, encoding="utf-8") as f:
            for raw in f:
                line = raw.strip()
                if not line or line.startswith("#") or ":" not in line:
                    continue
                key, value = line.split(":", 1)
                props[key.strip()] = value.strip()
    return props


@lru_cache(maxsize=1)
def get_properties():
    return parse_properties()


def _resolve(props, key, default=None):
    # variável de ambiente ZUMBI_<KEY> sobrepõe o arquivo
    env_key = "ZUMBI_" + key.upper()
    if env_key in os.environ:
        return os.environ[env_key]
    return props.get(key, default)


@dataclass(frozen=True)
class Config:
    db_user: str
    db_pwd: str
    db_host: str
    db_name: str
    db_ssl: bool = False
    db_ca: str | None = None
    db_debug_mode: bool = False
    api_host: str = "0.0.0.0"
    api_port: int = 8090
    flask_debug_mode: bool = False

    @classmethod
    def load(cls, path=_DEFAULT_PATH):
        props = parse_properties(path)

        def g(key, default=None):
            return _resolve(props, key, default)

        required = ("db_user", "db_pwd", "db_host", "db_name")
        missing = [k for k in required if not g(k)]
        if missing:
            raise RuntimeError(  # sem valores/segredos na mensagem
                "config: campos obrigatórios ausentes no .properties: "
                + ", ".join(missing)
            )

        return cls(
            db_user=g("db_user"),
            db_pwd=g("db_pwd"),
            db_host=g("db_host"),
            db_name=g("db_name"),
            db_ssl=g("db_ssl", "False") == "True",
            db_ca=(g("db_ca") or None),
            db_debug_mode=g("db_debug_mode", "False") == "True",
            api_host=g("api_host", "0.0.0.0"),
            api_port=int(g("api_port", "8090")),
            flask_debug_mode=g("flask_debug_mode", "False") == "True",
        )


@lru_cache(maxsize=1)
def get_config():
    return Config.load()
