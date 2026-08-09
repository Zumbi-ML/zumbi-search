import { CATEGORIES } from "@/lib/categories";
import type { Entity } from "@/lib/types";

// Agrupa as entidades por categoria e mostra uma linha rotulada por categoria
// (ex.: "Pessoas: George Floyd · Léo Paixão"), reaproveitando a taxonomia dos chips.
export default function EntityTags({ entities }: { entities: Entity[] }) {
  return (
    <div className="tags">
      {CATEGORIES.map((cat) => {
        const values = entities
          .filter((e) => e.category === cat.key)
          .map((e) => e.name);
        if (values.length === 0) return null;
        return (
          <div className="tagrow" key={cat.key}>
            <span
              className="catlabel"
              style={{ "--entity": cat.color } as React.CSSProperties}
            >
              <span className="cdot" />
              {cat.label}
            </span>
            <span className="catvals">{values.join(" · ")}</span>
          </div>
        );
      })}
    </div>
  );
}
