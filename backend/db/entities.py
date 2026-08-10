# encoding: utf-8
"""
Fonte única da taxonomia de entidades: rótulo de API ↔ tabela.

Todos os serviços (article/stats/search) e os testes derivam daqui, em vez de
repetir o mapeamento. `is_meta` marca metadados do artigo (ex.: `sources`) que
não são "entidade" pura.
"""
from dataclasses import dataclass

from db.tables.tb_definitions import (
    TablePeople, TableCities, TableStates, TableCountries, TableMovements,
    TableWorks, TableEducationals, TablePrivates, TablePublics, TablePolices,
    TablePoliticals, TableMedia, TableLaws, TableSources,
)


@dataclass(frozen=True)
class EntityDef:
    label: str        # rótulo de API, ex.: "people"
    table: type       # classe da tabela, ex.: TablePeople
    is_meta: bool = False  # metadado do artigo (ex.: sources), não entidade pura


ENTITIES = (
    EntityDef("people", TablePeople),
    EntityDef("cities", TableCities),
    EntityDef("states", TableStates),
    EntityDef("countries", TableCountries),
    EntityDef("movements", TableMovements),
    EntityDef("works", TableWorks),
    EntityDef("educational", TableEducationals),
    EntityDef("private", TablePrivates),
    EntityDef("public", TablePublics),
    EntityDef("polices", TablePolices),
    EntityDef("political", TablePoliticals),
    EntityDef("media", TableMedia),
    EntityDef("laws", TableLaws),
    EntityDef("sources", TableSources, is_meta=True),
)

BY_LABEL = {e.label: e for e in ENTITIES}
assert len(BY_LABEL) == len(ENTITIES), "labels duplicados no registry de entidades"

# conveniências derivadas
TABLE_BY_LABEL = {e.label: e.table for e in ENTITIES}
LABELS = tuple(e.label for e in ENTITIES)
ENTITY_LABELS = tuple(e.label for e in ENTITIES if not e.is_meta)  # exclui meta
