import { describe, it, expect } from "vitest";
import { highlightParts } from "@/lib/highlight";

const marked = (text: string, term: string) =>
  highlightParts(text, term)
    .filter((p) => p.mark)
    .map((p) => p.value);

describe("highlightParts", () => {
  it("marca o termo (case-insensitive)", () => {
    expect(marked("uma fala de Racismo hoje", "racismo")).toEqual(["Racismo"]);
  });

  it("ignora palavras curtas (<=2)", () => {
    expect(marked("O Racismo existe", "o racismo")).toEqual(["Racismo"]);
  });

  it("sem termo, devolve um único segmento não marcado", () => {
    expect(highlightParts("texto simples", "")).toEqual([
      { value: "texto simples", mark: false },
    ]);
  });

  it("escapa metacaracteres de regex (ponto é literal)", () => {
    expect(marked("lei 12.288 cotas", "12.288")).toEqual(["12.288"]);
    expect(marked("12X288 aqui", "12.288")).toEqual([]);
  });
});
