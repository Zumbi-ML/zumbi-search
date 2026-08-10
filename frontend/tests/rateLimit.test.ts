import { describe, it, expect } from "vitest";
import { rateLimit } from "@/lib/rateLimit";

describe("rateLimit", () => {
  it("permite até o limite e bloqueia depois, na mesma janela", () => {
    const key = "k" + Math.random();
    expect(rateLimit(key, 3, 10_000)).toBe(true);
    expect(rateLimit(key, 3, 10_000)).toBe(true);
    expect(rateLimit(key, 3, 10_000)).toBe(true);
    expect(rateLimit(key, 3, 10_000)).toBe(false);
  });

  it("chaves diferentes são independentes", () => {
    expect(rateLimit("a" + Math.random(), 1, 10_000)).toBe(true);
    expect(rateLimit("b" + Math.random(), 1, 10_000)).toBe(true);
  });

  it("libera quando a janela expira", () => {
    const key = "w" + Math.random();
    expect(rateLimit(key, 1, 1)).toBe(true); // janela de 1ms
    const start = Date.now();
    while (Date.now() - start < 3) {
      /* espera a janela passar */
    }
    expect(rateLimit(key, 1, 1)).toBe(true);
  });
});
