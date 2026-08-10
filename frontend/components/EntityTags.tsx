import { CATEGORIES } from "@/lib/categories";
import type { Entity } from "@/lib/types";

// Agrupa as entidades por categoria e mostra uma linha rotulada por categoria
// (ex.: "Pessoas: George Floyd · Léo Paixão"), reaproveitando a taxonomia dos chips.
// `limit` trunca os valores por linha na lista de resultados (mostra "+N"); sem limite
// (gaveta) mostra a lista completa.
export default function EntityTags({
  entities,
  limit,
}: {
  entities: Entity[];
  limit?: number;
}) {
  return (
    <div className="tags">
      {CATEGORIES.map((cat) => {
        const all = Array.from(
          new Set(
            entities.filter((e) => e.category === cat.key).map((e) => e.name),
          ),
        );
        if (all.length === 0) return null;
        const shown = limit ? all.slice(0, limit) : all;
        const rest = all.length - shown.length;
        return (
          <div className="tagrow" key={cat.key}>
            <span
              className="catlabel"
              style={{ "--entity": cat.color } as React.CSSProperties}
            >
              <span className="cdot" />
              {cat.label}
            </span>
            <span className="catvals">
              {shown.join(" · ")}
              {rest > 0 && <span className="catmore"> · +{rest}</span>}
            </span>
          </div>
        );
      })}
    </div>
  );
}
