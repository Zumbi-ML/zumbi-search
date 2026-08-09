# encoding: utf-8
from sqlalchemy import text
from db.base_service import BaseService
from db.tables.tb_definitions import (
    TableSources, TableMedia, TableMovements, TablePeople, TableEducationals,
    TablePrivates, TablePublics, TableWorks, TableCities, TableStates,
    TableCountries, TableLaws, TablePolices, TablePoliticals,
)

# rótulo de API -> classe da tabela de entidade (mesmo conjunto de article_service)
ENTITY_TABLES = {
    "sources": TableSources, "media": TableMedia, "movements": TableMovements,
    "people": TablePeople, "educational": TableEducationals, "private": TablePrivates,
    "public": TablePublics, "works": TableWorks, "cities": TableCities,
    "states": TableStates, "countries": TableCountries, "laws": TableLaws,
    "polices": TablePolices, "political": TablePoliticals,
}

_SEARCH_SQL = text(
    """
    SELECT hashed_url, url, title, site_name, published_time, authors, content,
           MATCH(title, content) AGAINST (:q IN NATURAL LANGUAGE MODE) AS score
    FROM tb_articles
    WHERE MATCH(title, content) AGAINST (:q IN NATURAL LANGUAGE MODE)
    ORDER BY score DESC
    LIMIT :limit OFFSET :offset
    """
)
_COUNT_SQL = text(
    "SELECT COUNT(*) FROM tb_articles "
    "WHERE MATCH(title, content) AGAINST (:q IN NATURAL LANGUAGE MODE)"
)

_MAX_LIMIT = 50
_SNIPPET_WIDTH = 280


def _snippet(content, query, width=_SNIPPET_WIDTH):
    """Trecho em torno da 1a ocorrência de uma palavra do termo; senão, o início."""
    if not content:
        return ""
    txt = " ".join(content.split())
    low = txt.lower()
    for word in query.split():
        if len(word) > 2:
            idx = low.find(word.lower())
            if idx >= 0:
                start = max(0, idx - width // 3)
                end = start + width
                return (("…" if start > 0 else "") + txt[start:end]
                        + ("…" if end < len(txt) else ""))
    return txt[:width] + ("…" if len(txt) > width else "")


class SearchService(BaseService):
    """Busca textual (MySQL FULLTEXT) com ranking, paginação, trecho e entidades."""

    def search(self, query, limit=20, offset=0):
        q = (query or "").strip()
        limit = max(1, min(int(limit), _MAX_LIMIT))
        offset = max(0, int(offset))
        if not q:
            return {"total": 0, "limit": limit, "offset": offset, "hits": []}

        rows = self._session.execute(
            _SEARCH_SQL, {"q": q, "limit": limit, "offset": offset}
        ).fetchall()
        total = self._session.execute(_COUNT_SQL, {"q": q}).scalar() or 0

        hashes = [r.hashed_url for r in rows]
        entities = self._entities_for(hashes)

        hits = []
        for r in rows:
            published = (
                r.published_time.strftime("%Y-%m-%d") if r.published_time else None
            )
            hits.append({
                "hashed_url": r.hashed_url,
                "url": r.url,
                "title": r.title,
                "site_name": r.site_name,
                "published_time": published,
                "authors": r.authors,
                "snippet": _snippet(r.content, q),
                "score": float(r.score),
                "entities": entities.get(r.hashed_url, {}),
            })
        return {"total": int(total), "limit": limit, "offset": offset, "hits": hits}

    def _entities_for(self, hashes):
        """{hashed_url: {label: [nomes...]}} para o conjunto de hashes (1 query por tabela)."""
        result = {h: {} for h in hashes}
        if not hashes:
            return result
        for label, cls in ENTITY_TABLES.items():
            rows = (
                self._session.query(cls.hashed_url, cls.name)
                .filter(cls.hashed_url.in_(hashes))
                .all()
            )
            for hashed_url, name in rows:
                result.setdefault(hashed_url, {}).setdefault(label, []).append(name)
        return result
