// Rate limiter simples (janela deslizante, em memória) para o BFF.
// Suficiente para uma instância (MVP). Em produção com múltiplas instâncias,
// trocar por um store compartilhado (ex.: Redis).

const store = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const cutoff = now - windowMs;
  const hits = (store.get(key) ?? []).filter((t) => t > cutoff);
  if (hits.length >= limit) {
    store.set(key, hits);
    return false;
  }
  hits.push(now);
  store.set(key, hits);
  return true;
}
