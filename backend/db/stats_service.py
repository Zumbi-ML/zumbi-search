from db.base_service import BaseService
from db.tb_searchers.searchers import EntitySearcher
from db.entities import ENTITIES

class StatsService(BaseService):
    """
    This class offers indicators about the entities
    """

    def __init__(self, session=None):
        """
        Constructor
        """
        super().__init__(session=session)

    def count_entities(self, criteria):
        """
        Counts the ocurrences of the entities that satisfies the criteria
        """
        result_map = {}

        searchers = self._searcher_mapping()
        for key in criteria.keys():
            if (not criteria[key]):
                continue
            name = criteria[key]
            result_map[key] = searchers[key].count_by_name(name)

        return result_map

    def count_ents_by_freq(self, topk=10):
        """
        Counts the ocurrences of the entities
        """
        result_map = {}

        searchers = self._searcher_mapping()
        for key in searchers.keys():
            result_map[key] = searchers[key].count_by_freq(topk)

        return result_map

    def _searcher_mapping(self):
        """
        Mapa {label: searcher} derivado do registry único de entidades (db.entities).
        """
        return {e.label: EntitySearcher(self._session, e) for e in ENTITIES}
