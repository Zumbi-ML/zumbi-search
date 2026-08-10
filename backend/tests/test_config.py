import pytest
from utils import get_property
from config import Config


# Caracterização do get_property (compat): lê existente, None para inexistente.
def test_get_property_reads_existing_and_missing():
    assert get_property("db_host")  # chave existente, valor não-vazio
    assert get_property("chave_que_nao_existe_zzz") is None


# Config (R3): parse único, env sobrepõe, validação.
def test_config_env_overrides_properties(monkeypatch, tmp_path):
    p = tmp_path / ".properties"
    p.write_text("db_user:file_user\ndb_pwd:x\ndb_host:h\ndb_name:n\n")
    monkeypatch.setenv("ZUMBI_DB_USER", "env_user")
    cfg = Config.load(str(p))
    assert cfg.db_user == "env_user"  # env sobrepõe o arquivo
    assert cfg.db_pwd == "x"


def test_config_missing_required_raises(tmp_path):
    p = tmp_path / ".properties"
    p.write_text("db_user:u\n")  # faltam pwd/host/name
    with pytest.raises(RuntimeError, match="obrigat"):
        Config.load(str(p))


def test_config_types_and_defaults(tmp_path):
    p = tmp_path / ".properties"
    p.write_text(
        "db_user:u\ndb_pwd:p\ndb_host:h\ndb_name:n\ndb_ssl:True\napi_port:9999\n"
    )
    cfg = Config.load(str(p))
    assert cfg.db_ssl is True
    assert cfg.api_port == 9999
    assert cfg.db_ca is None
    assert cfg.api_host == "0.0.0.0"  # default
