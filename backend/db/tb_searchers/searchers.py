from db.tables.tb_definitions import TableArticles
from sqlalchemy import or_
from zmb_labels import ZmbLabels
from sqlalchemy.sql import func
from sqlalchemy.sql import desc

class SearchType:
    NAME = "name"
    HASH = "hash"

class BaseSearcher(object):

    def __init__(self, session, commit_on_exit=False, close_on_exit=False):
        self._session = session
        self._commit_on_exit = commit_on_exit
        self._close_on_exit = close_on_exit

    def set_search_criteria(self, search_by, criteria):
        self._search_by = search_by
        self._criteria = criteria

    def query(self, api_label, class_):
        """
        A query can be performed in two ways: by criteria, which has the format
        of a JSON such as {"people": ["Martin Luther King"]} or by hash such as
        '3ac881ce9b0b838dadceeb5fb95bfffc'
        Args:
            api_label: a label such as "people", "political", "public"
            class_: The table class that can handle the request such as
                    TablePeople or TableMovements
        """
        if (self._search_by == SearchType.NAME):
            # E.g.: se "people" não está no _criteria -> retorna None
            if (not api_label in self._criteria.keys()):
                return None

            params = self._criteria[api_label]
            if (not params):
                return None

            filter_group = [class_.name.like(f"%{name}%") for name in params]
            results = self._session.query(class_).filter(or_(*filter_group))

        elif (self._search_by == SearchType.HASH):
            params = self._criteria
            results = self._session.query(class_).filter(class_.hashed_url == params)

        return self._build_return_map(results, api_label)

    def count_by_name(self, class_, name):
        """
        Count the number of entries for this entity
        """
        result = self._session.query(class_.name,
                                      func.count('*').label('count')) \
                                        .filter(class_.name.like(f"%{name}%")) \
                                          .group_by(class_.name) \
                                            .order_by(desc('count'))
        result_lst = []
        for row in result:
            result_lst.append({'name': row.name, 'count': row.count})
        return result_lst

    def count_by_freq(self, class_, topk=10):
        """
        Count the number of ocurrences of an entity
        """
        result = self._session.query(class_.name, \
                                        func.count('*').label('count')) \
                                            .group_by(class_.name) \
                                                .order_by(desc('count'))
        k = 0
        result_lst = []
        for row in result:
            if (k >= topk):
                break
            result_lst.append({'name': row.name, 'count': row.count})
            k += 1
        return result_lst

    def _build_return_map(self, results, entity_name):
        """
        Transform results into a map:
        {<hash>: {<entity_name>: ["val1", "val2"]}}
        """
        result_map = {}
        for row in results:
            if (not row.hashed_url in result_map.keys()):
                result_map[row.hashed_url] = {entity_name: []}
            result_map[row.hashed_url][entity_name].append(row.name)
        return result_map

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        """
        On exit: rollback em erro, commit só no caminho feliz, fecha sempre.
        By default _commit_on_exit and _close_on_exit are initialized with False.
        """
        try:
            if self._session is None:
                return
            if exc_type is not None:
                self._session.rollback()
            elif self._commit_on_exit:
                self._session.commit()
        finally:
            if self._session is not None and self._close_on_exit:
                self._session.close()


# Searcher genérico, parametrizado por um EntityDef (label + tabela).
# Substitui as ~14 subclasses idênticas que existiam aqui.
# ==============================================================================

class EntitySearcher(BaseSearcher):

    def __init__(self, session, entity):
        super().__init__(session)
        self._entity = entity

    def query(self):
        return super().query(self._entity.label, self._entity.table)

    def count_by_name(self, name):
        return super().count_by_name(self._entity.table, name)

    def count_by_freq(self, topk=10):
        return super().count_by_freq(self._entity.table, topk)


# Articles searcher — metadados do artigo por hash (não é entidade).
# ==============================================================================

class ArticlesSearcher(BaseSearcher):

    def query(self, hashed_url):
        article = self._session.query(TableArticles) \
                        .filter(TableArticles.hashed_url == hashed_url).first()
        meta = {}
        if article is not None:
            meta[ZmbLabels.Article.Title.api()] = article.title
            meta[ZmbLabels.Article.Keyword.api()] = article.keywords
            meta[ZmbLabels.Article.Section.api()] = article.section
            meta[ZmbLabels.Article.Site.api()] = article.site_name
            meta[ZmbLabels.Article.Author.api()] = article.authors
            published_time = ""
            if article.published_time:
                published_time = article.published_time.strftime("%Y-%m-%d")
            meta[ZmbLabels.Article.PublishedTime.api()] = published_time
            meta[ZmbLabels.Article.URL.api()] = article.url
        return meta
