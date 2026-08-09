import React from "react";
import { highlightParts } from "@/lib/highlight";

// Realça as palavras da busca compondo nós React (sem injeção de HTML).
export function Highlight({ text, term }: { text: string; term: string }) {
  return (
    <>
      {highlightParts(text, term).map((p, i) =>
        p.mark ? (
          <mark key={i}>{p.value}</mark>
        ) : (
          <React.Fragment key={i}>{p.value}</React.Fragment>
        ),
      )}
    </>
  );
}
