import { NextResponse } from "next/server";
import { getFlightsPayload } from "@/lib/flightService";

export const dynamic = "force-dynamic";
export const maxDuration = 15;

/**
 * Chamado pelo Vercel Cron a cada 5 min. Força a atualização da camada de dados
 * (OpenSky + escala). Se CRON_SECRET estiver definido, exige o header
 * Authorization: Bearer <CRON_SECRET> (a Vercel envia automaticamente).
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const payload = await getFlightsPayload(true);
  return NextResponse.json(
    {
      ok: true,
      syncedAt: new Date(payload.generatedAt).toISOString(),
      source: payload.source,
      openSky: payload.openSky,
      summary: payload.summary,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
