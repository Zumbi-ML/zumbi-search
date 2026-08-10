"use client";

import { useState } from "react";
import { categoryColor } from "@/lib/categories";
import {
  entityKey,
  type Facets as FacetsData,
  type Filters,
  type Period,
} from "@/lib/search";

const PERIOD_LABELS: [Period, string][] = [
  ["all", "Todas"],
  ["2020", "2020—22"],
  ["old", "2011—19"],
  ["none", "Sem data"],
];

const GROUP_LIMIT = 8;

// Lista de opções com corte: mostra até GROUP_LIMIT e um "mostrar mais (+N)".
function CappedList({ children }: { children: React.ReactNode[] }) {
  const [open, setOpen] = useState(false);
  const extra = children.length - GROUP_LIMIT;
  const shown = open ? children : children.slice(0, GROUP_LIMIT);
  return (
    <>
      {shown}
      {extra > 0 && (
        <button
          type="button"
          className="fmore"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
        >
          {open ? "mostrar menos" : `mostrar mais (+${extra})`}
        </button>
      )}
    </>
  );
}

export default function Facets({
  facets,
  filters,
  onChange,
}: {
  facets: FacetsData;
  filters: Filters;
  onChange: (f: Filters) => void;
}) {
  const setPeriod = (period: Period) => onChange({ ...filters, period });

  const toggle = (list: string[], value: string) =>
    list.includes(value) ? list.filter((x) => x !== value) : [...list, value];

  const toggleSource = (s: string) =>
    onChange({ ...filters, sources: toggle(filters.sources, s) });

  const toggleEntity = (key: string) =>
    onChange({ ...filters, entities: toggle(filters.entities, key) });

  const clearAll = () =>
    onChange({ ...filters, period: "all", sources: [], entities: [] });

  const periodCount = (p: Period) =>
    p === "all"
      ? facets.period.all
      : p === "2020"
        ? facets.period.y2020
        : p === "old"
          ? facets.period.old
          : facets.period.none;

  return (
    <aside className="filters" aria-label="Filtros">
      <div className="filters-head">
        <span>Filtros</span>
        <button className="clear-all" onClick={clearAll}>
          Limpar tudo
        </button>
      </div>

      <div className="fgroup">
        <h3>Data</h3>
        {PERIOD_LABELS.map(([val, label]) => (
          <button
            key={val}
            className={"popt" + (filters.period === val ? " on" : "")}
            onClick={() => setPeriod(val)}
          >
            <span>{label}</span>
            <span className="fcount">{periodCount(val)}</span>
          </button>
        ))}
      </div>

      <div className="fgroup">
        <h3>Fonte</h3>
        <CappedList>
          {facets.sources.map((s) => (
            <label
              key={s.value}
              className={"fopt" + (filters.sources.includes(s.value) ? " on" : "")}
            >
              <input
                type="checkbox"
                checked={filters.sources.includes(s.value)}
                onChange={() => toggleSource(s.value)}
              />
              <span className="fname">{s.value}</span>
              <span className="fcount">{s.count}</span>
            </label>
          ))}
        </CappedList>
      </div>

      {facets.categories.map((cat) => (
        <div className="fgroup" key={cat.key}>
          <h3 style={{ "--entity": categoryColor(cat.key) } as React.CSSProperties}>
            <span className="cdot" />
            {cat.label}
          </h3>
          <CappedList>
            {cat.values.map((v) => {
              const key = entityKey(cat.key, v.value);
              const checked = filters.entities.includes(key);
              return (
                <label key={key} className={"fopt" + (checked ? " on" : "")}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleEntity(key)}
                  />
                  <span className="fname">{v.value}</span>
                  <span className="fcount">{v.count}</span>
                </label>
              );
            })}
          </CappedList>
        </div>
      ))}
    </aside>
  );
}
