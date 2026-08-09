import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { mockProvider } from "@/lib/data/mockProvider";
import { createApiProvider } from "@/lib/data/apiProvider";

describe("mockProvider", () => {
  it("devolve hits + facetas para um termo", async () => {
    const res = await mockProvider.search({ q: "racismo" });
    expect(res.total).toBe(res.hits.length);
    expect(res.hits.length).toBeGreaterThan(0);
    expect(res.facets.sources.length).toBeGreaterThan(0);
  });
});

// Resposta do backend real: GET /api/v1/search/ -> { total, limit, offset, hits }
const RESPONSE = {
  total: 1,
  limit: 50,
  offset: 0,
  hits: [
    {
      hashed_url: "hash1",
      url: "https://exemplo.com/x",
      title: "Título X",
      site_name: "Folha de S.Paulo",
      published_time: "2021-05-25",
      authors: "Fulano",
      snippet: "trecho com racismo",
      score: 12.5,
      entities: {
        people: ["George Floyd"],
        cities: ["São Paulo"],
        countries: ["Brasil"],
        laws: ["Lei Áurea"], // sem categoria no front -> deve ser ignorada
      },
    },
  ],
};

describe("apiProvider (adaptador do /api/v1/search/)", () => {
  beforeEach(() => {
    vi.stubEnv("ZUMBI_API_BASE_URL", "http://api.test");
    vi.stubEnv("ZUMBI_API_KEY", "chave");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("mapeia hits para Article[] (snippet->content, entidades categorizadas)", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => RESPONSE })));
    const res = await createApiProvider().search({ q: "racismo" });
    expect(res.total).toBe(1);
    expect(res.hits).toHaveLength(1);
    const a = res.hits[0];
    expect(a.hashedUrl).toBe("hash1");
    expect(a.url).toBe("https://exemplo.com/x");
    expect(a.siteName).toBe("Folha de S.Paulo");
    expect(a.content).toBe("trecho com racismo"); // snippet vira content
    expect(a.entities).toEqual(
      expect.arrayContaining([
        { name: "George Floyd", category: "person" },
        { name: "São Paulo", category: "place" },
        { name: "Brasil", category: "country" },
      ]),
    );
    // "laws" não tem categoria no front -> ignorada
    expect(a.entities.some((e) => e.name === "Lei Áurea")).toBe(false);
  });

  it("chama /api/v1/search/ com q + limit e envia x-api-key", async () => {
    const spy = vi.fn(async () => ({ ok: true, json: async () => ({ total: 0, hits: [] }) }));
    vi.stubGlobal("fetch", spy);
    await createApiProvider().search({ q: "floyd" });
    const [url, opts] = spy.mock.calls[0] as [URL, RequestInit];
    expect(String(url)).toContain("/api/v1/search/");
    expect(String(url)).toContain("q=floyd");
    expect(String(url)).toContain("limit=50");
    expect((opts.headers as Record<string, string>)["x-api-key"]).toBe("chave");
  });

  it("q vazio não chama a API e devolve vazio", async () => {
    const spy = vi.fn();
    vi.stubGlobal("fetch", spy);
    const res = await createApiProvider().search({ q: "   " });
    expect(res.total).toBe(0);
    expect(res.hits).toHaveLength(0);
    expect(spy).not.toHaveBeenCalled();
  });

  it("falha claro quando env não está configurado", async () => {
    vi.unstubAllEnvs();
    await expect(createApiProvider().search({ q: "x" })).rejects.toThrow(/não configurados/);
  });
});
