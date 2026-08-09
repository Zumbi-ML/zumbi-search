"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  applyFilters,
  emptyFilters,
  type Filters,
  type Sort,
} from "@/lib/search";
import type { SearchResult } from "@/lib/data";
import type { Article } from "@/lib/types";
import SearchBar from "./SearchBar";
import Facets from "./Facets";
import ResultCard from "./ResultCard";
import Drawer from "./Drawer";

function ResultsInner({ q }: { q: string }) {
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [selected, setSelected] = useState<Article | null>(null);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Busca via BFF (/api/search). A UI nunca fala com o backend direto.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetch(`/api/search?q=${encodeURIComponent(q)}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data: SearchResult) => {
        if (!cancelled) {
          setResult(data);
          setLoading(false);
        }
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "erro");
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [q]);

  // Facetas selecionadas são aplicadas no cliente sobre os hits do termo.
  const rows = useMemo(
    () => (result ? applyFilters(result.hits, filters) : []),
    [result, filters],
  );
  const total = result?.total ?? 0;
  const hasFilters =
    filters.sources.length > 0 ||
    filters.entities.length > 0 ||
    filters.period !== "all";
  const setSort = (sort: Sort) => setFilters((f) => ({ ...f, sort }));

  return (
    <main className="shell">
      <div className="results">
        <div className="searchbar">
          <SearchBar initial={q} />
        </div>

        <div className="summary">
          <div className="count">
            <b>{loading ? "…" : hasFilters ? `${rows.length} de ${total}` : total}</b>{" "}
            matérias <span className="for">para “{q || "tudo"}”</span>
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
          {result && (
            <Facets facets={result.facets} filters={filters} onChange={setFilters} />
          )}
          <div className="list">
            {loading ? (
              <div className="empty">Buscando…</div>
            ) : error ? (
              <div className="empty">Não foi possível buscar agora ({error}).</div>
            ) : rows.length === 0 ? (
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
