import React from "react";

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Realça as palavras da busca compondo nós React (sem injeção de HTML).
export function Highlight({ text, term }: { text: string; term: string }) {
  const words = term
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .map(escapeRe);
  if (words.length === 0) return <>{text}</>;

  const splitRe = new RegExp(`(${words.join("|")})`, "gi");
  const testRe = new RegExp(`^(${words.join("|")})$`, "i");
  const parts = text.split(splitRe);

  return (
    <>
      {parts.map((part, i) =>
        testRe.test(part) ? <mark key={i}>{part}</mark> : <React.Fragment key={i}>{part}</React.Fragment>,
      )}
    </>
  );
}
