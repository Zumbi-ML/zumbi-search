const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export interface HighlightPart {
  value: string;
  mark: boolean;
}

// Divide o texto em segmentos, marcando as ocorrências das palavras (>2 chars)
// do termo de busca. Lógica pura (sem React) — o realce visual vive em
// components/Highlight.tsx.
export function highlightParts(text: string, term: string): HighlightPart[] {
  const words = term
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .map(escapeRe);
  if (words.length === 0) return [{ value: text, mark: false }];

  const splitRe = new RegExp(`(${words.join("|")})`, "gi");
  const testRe = new RegExp(`^(${words.join("|")})$`, "i");
  return text
    .split(splitRe)
    .filter((p) => p !== "")
    .map((p) => ({ value: p, mark: testRe.test(p) }));
}
