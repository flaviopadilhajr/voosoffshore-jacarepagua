import { FLEET } from "./fleet";
import { buildDaySchedule, computeStatus, summarize } from "./schedule";
import type { Flight, FlightsPayload, OpenSkyInfo } from "./types";

const OPENSKY_URL =
  "https://opensky-network.org/api/states/all?lamin=-25.5&lomin=-44.5&lamax=-22.5&lomax=-41.5";
const OPENSKY_TTL_MS = 55_000;
const OPENSKY_TIMEOUT_MS = 5_000;

interface OpenSkySnapshot {
  fetchedAt: number;
  info: OpenSkyInfo;
  airbornePrefixes: Set<string>;
}

let cache: OpenSkySnapshot | null = null;

/** Normaliza callsign/matrícula: "PR-JBQ" → "PRJBQ". */
function norm(s: string): string {
  return s.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
}

async function fetchOpenSky(force: boolean): Promise<OpenSkySnapshot> {
  const now = Date.now();
  if (!force && cache && now - cache.fetchedAt < OPENSKY_TTL_MS) return cache;

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), OPENSKY_TIMEOUT_MS);
  try {
    const res = await fetch(OPENSKY_URL, {
      cache: "no-store",
      signal: ctrl.signal,
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error(`OpenSky HTTP ${res.status}`);
    const json = (await res.json()) as { states?: unknown[][] | null };
    const states = json.states ?? [];

    const fleetKeys = new Map(FLEET.map((a) => [norm(a.prefix), a.prefix]));
    const airbornePrefixes = new Set<string>();
    let airborne = 0;

    for (const s of states) {
      const onGround = s[8] === true;
      if (onGround) continue;
      airborne += 1;
      const callsign = typeof s[1] === "string" ? norm(s[1]) : "";
      for (const [key, prefix] of fleetKeys) {
        if (callsign.includes(key)) airbornePrefixes.add(prefix);
      }
    }

    cache = {
      fetchedAt: now,
      info: { ok: true, airborneInArea: airborne, matched: airbornePrefixes.size },
      airbornePrefixes,
    };
    return cache;
  } catch (err) {
    const message = err instanceof Error ? err.message : "erro desconhecido";
    // Mantém o último resultado bom, se houver; senão devolve falha (fallback determinístico).
    if (cache) {
      return { ...cache, info: { ...cache.info, ok: false, error: message } };
    }
    return {
      fetchedAt: now,
      info: { ok: false, airborneInArea: 0, matched: 0, error: message },
      airbornePrefixes: new Set(),
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Camada híbrida:
 * 1) OpenSky (bounding box RJ / Bacia de Santos) para aeronaves realmente no ar;
 * 2) escala estruturada do dia de SBJR;
 * 3) fallback determinístico baseado no relógio de Brasília.
 */
export async function getFlightsPayload(force = false): Promise<FlightsPayload> {
  const now = Date.now();
  const sky = await fetchOpenSky(force);
  const raw = buildDaySchedule(now);

  const flights: Flight[] = raw.map((f) => {
    const status = computeStatus(f, now);
    const airborne = status === "Em Voo" || status === "Decolagem";
    return { ...f, status, live: airborne && sky.airbornePrefixes.has(f.prefix) };
  });

  return {
    flights,
    summary: summarize(flights, now),
    generatedAt: now,
    source: sky.info.ok ? "opensky+schedule" : "schedule",
    openSky: sky.info,
  };
}
