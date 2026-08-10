from utils import get_property

# Caracteriza o comportamento atual de leitura de config (antes do R3):
# lê uma chave existente e devolve None para uma inexistente.


def test_get_property_reads_existing_and_missing():
    assert get_property("db_host")  # chave existente, valor não-vazio
    assert get_property("chave_que_nao_existe_zzz") is None
