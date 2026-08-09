"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { MOCK_ARTICLES } from "@/lib/mock";
import {
  applyFilters,
  computeFacets,
  emptyFilters,
  termMatch,
  type Filters,
  type Sort,
} from "@/lib/search";
import type { Article } from "@/lib/types";
import SearchBar from "./SearchBar";
import Facets from "./Facets";
import ResultCard from "./ResultCard";
import Drawer from "./Drawer";

function ResultsInner({ q }: { q: string }) {
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [selected, setSelected] = useState<Article | null>(null);

  const termRows = useMemo(() => termMatch(MOCK_ARTICLES, q), [q]);
  const facets = useMemo(() => computeFacets(termRows), [termRows]);
  const rows = useMemo(() => applyFilters(termRows, filters), [termRows, filters]);

  const setSort = (sort: Sort) => setFilters((f) => ({ ...f, sort }));

  return (
    <main className="shell">
      <div className="results">
        <div className="searchbar">
          <SearchBar initial={q} />
        </div>

        <div className="summary">
          <div className="count">
            <b>{rows.length}</b> matérias{" "}
            <span className="for">para “{q || "tudo"}”</span>
          </div>
          <div className="sort" role="group" aria-label="Ordenação">
            <button
              className={filters.sort === "rel" ? "active" : ""}
              onClick={() => setSort("rel")}
            >
              Relevância
            </button>
            <button
              className={filters.sort === "date" ? "active" : ""}
              onClick={() => setSort("date")}
            >
              Data
            </button>
          </div>
        </div>

        <div className="result-grid">
          <Facets facets={facets} filters={filters} onChange={setFilters} />
          <div className="list">
            {rows.length === 0 ? (
              <div className="empty">Nada por aqui. Remova um filtro.</div>
            ) : (
              rows.map((a) => (
                <ResultCard
                  key={a.hashedUrl}
                  article={a}
                  term={q}
                  onOpen={() => setSelected(a)}
                />
              ))
            )}
          </div>
        </div>
      </div>

      <Drawer article={selected} term={q} onClose={() => setSelected(null)} />
    </main>
  );
}

export default function ResultsView() {
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  // key={q}: nova busca reinicia as facetas selecionadas.
  return <ResultsInner key={q} q={q} />;
}
