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

const RAW = {
  hash1: {
    title: "Título X",
    site_name: "Folha de S.Paulo",
    authors: "Fulano",
    published_time: "2021-05-25",
    url: "https://exemplo.com/x",
    people: ["George Floyd"],
    cities: ["São Paulo"],
    countries: ["Brasil"],
  },
};

describe("apiProvider (adaptador do backend real)", () => {
  beforeEach(() => {
    vi.stubEnv("ZUMBI_API_BASE_URL", "http://api.test");
    vi.stubEnv("ZUMBI_API_KEY", "chave");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("mapeia a resposta crua para Article[] com entidades categorizadas", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => RAW })));
    const res = await createApiProvider().search({ q: "floyd" });
    expect(res.hits).toHaveLength(1);
    const a = res.hits[0];
    expect(a.hashedUrl).toBe("hash1");
    expect(a.url).toBe("https://exemplo.com/x");
    expect(a.siteName).toBe("Folha de S.Paulo");
    expect(a.content).toBe(""); // lacuna conhecida: busca não retorna content
    expect(a.entities).toEqual(
      expect.arrayContaining([
        { name: "George Floyd", category: "person" },
        { name: "São Paulo", category: "place" },
        { name: "Brasil", category: "country" },
      ]),
    );
  });

  it("envia x-api-key e chama /api/v1/articles/ com o termo", async () => {
    const spy = vi.fn(async () => ({ ok: true, json: async () => ({}) }));
    vi.stubGlobal("fetch", spy);
    await createApiProvider().search({ q: "floyd" });
    const [url, opts] = spy.mock.calls[0] as [URL, RequestInit];
    expect(String(url)).toContain("/api/v1/articles/");
    expect(String(url)).toContain("people=floyd");
    expect((opts.headers as Record<string, string>)["x-api-key"]).toBe("chave");
  });

  it("falha claro quando env não está configurado", async () => {
    vi.unstubAllEnvs();
    await expect(createApiProvider().search({ q: "x" })).rejects.toThrow(/não configurados/);
  });
});
