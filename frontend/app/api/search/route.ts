import { NextResponse } from "next/server";
import { getProvider } from "@/lib/data";

// BFF de busca. Roda sempre no servidor: esconde a x-api-key e escolhe a fonte
// de dados (mock/api). A UI só conversa com esta rota.
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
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
