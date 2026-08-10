# -*- coding: UTF-8 -*-

from datetime import date
from config import get_properties


def get_property(property):
    """
    Compat: valor bruto de uma chave do `.properties`. Agora resolve o caminho
    de forma independente do cwd e casa a chave de forma exata (via config).
    Prefira `config.get_config()` no código novo.
    """
    return get_properties().get(property)


def str2date(str_date, sep="-"):
    year, month, day = str_date.split(sep)
    return date(int(year), int(month), int(day))
