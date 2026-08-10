import { NextResponse } from "next/server";
import { getProvider } from "@/lib/data";
import { rateLimit } from "@/lib/rateLimit";

// BFF de busca. Roda sempre no servidor: esconde a x-api-key e escolhe a fonte
// de dados (mock/api). A UI só conversa com esta rota.
export const dynamic = "force-dynamic";

const RATE_LIMIT = 30; // requisições
const WINDOW_MS = 60_000; // por minuto, por IP

export async function GET(request: Request) {
  const ip = (request.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if (!rateLimit(`search:${ip}`, RATE_LIMIT, WINDOW_MS)) {
    return NextResponse.json(
      { error: "Muitas requisições. Tente novamente em instantes." },
      { status: 429 },
    );
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";

  try {
    const result = await getProvider().search({ q });
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro desconhecido";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
