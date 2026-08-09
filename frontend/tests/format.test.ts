import { describe, it, expect } from "vitest";
import { formatDate } from "@/lib/format";

describe("formatDate", () => {
  it("formata ISO para pt-BR curto", () => {
    expect(formatDate("2021-08-19")).toBe("19 AGO 2021");
    expect(formatDate("2018-03-15")).toBe("15 MAR 2018");
  });

  it("data nula vira SEM DATA", () => {
    expect(formatDate(null)).toBe("SEM DATA");
  });
});
