// Smoke e2e — dirige a UI real no Chrome e falha se houver erro de console/página.
// Requer um servidor rodando (npm run dev OU npm run build && npm start).
//   BASE_URL=http://localhost:3000 node tests/e2e/smoke.mjs
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const errors = [];
const steps = [];

// Ruído benigno: prefetch RSC abortado por navegação; favicon.
const isBenign = (m) => /_rsc=.*ERR_ABORTED/.test(m) || /favicon\.ico/.test(m);

const browser = await chromium.launch({ channel: "chrome", args: ["--no-sandbox"] });
const page = await browser.newPage();
page.on("console", (m) => {
  if (m.type() === "error" && !isBenign(m.text())) errors.push("console: " + m.text());
});
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));

async function step(name, fn) {
  try {
    await fn();
    steps.push("ok   " + name);
  } catch (e) {
    steps.push("FAIL " + name + " -> " + e.message);
    errors.push("step " + name + ": " + e.message);
  }
}

await step("home carrega", async () => {
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("h1");
});
await step("exemplos -> busca", async () => {
  await page.getByRole("button", { name: /Exemplos de busca/ }).click();
  await page.getByRole("button", { name: "George Floyd", exact: true }).click();
  await page.waitForURL("**/busca**");
});
await step("resultados renderizam", async () => {
  await page.waitForSelector(".item", { timeout: 6000 });
});
await step("faceta filtra", async () => {
  await page.locator(".filters input[type=checkbox]").first().check();
});
await step("gaveta abre e fecha", async () => {
  await page.locator(".item h2").first().click();
  await page.waitForSelector(".drawer.on", { timeout: 3000 });
  await page.keyboard.press("Escape");
  await page.waitForSelector(".drawer:not(.on)", { timeout: 3000 });
});
await step("ordenar por data", async () => {
  await page.getByRole("button", { name: "Data", exact: true }).click();
});
await step("BFF responde JSON", async () => {
  const res = await page.request.get(BASE + "/api/search?q=racismo");
  if (!res.ok()) throw new Error("HTTP " + res.status());
  const json = await res.json();
  if (!Array.isArray(json.hits)) throw new Error("resposta sem hits[]");
});

await page.waitForTimeout(500); // deixa RSC pendente concluir
await browser.close();

console.log(steps.join("\n"));
if (errors.length) {
  console.error("\n✗ Falhas:\n" + errors.join("\n"));
  process.exit(1);
}
console.log("\n✓ smoke e2e ok");
