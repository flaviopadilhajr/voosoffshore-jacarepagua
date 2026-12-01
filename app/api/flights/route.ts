import { NextResponse } from "next/server";
import { getFlightsPayload } from "@/lib/flightService";

export const dynamic = "force-dynamic";
export const maxDuration = 15;

export async function GET() {
  const payload = await getFlightsPayload();
  return NextResponse.json(payload, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}
