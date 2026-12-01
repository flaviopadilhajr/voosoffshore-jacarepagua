import { CYCLE_MIN, FLEET, OUTBOUND_MIN, UNITS } from "./fleet";
import type { DaySummary, Flight, FlightStatus } from "./types";
import { brtDayStart, fmtBRT } from "./utils";

const MIN = 60_000;

/** PRNG determinístico (mulberry32). */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seedFromDay(dayStart: number): number {
  // dayStart é a meia-noite BRT em UTC; usa o dia como semente.
  return Math.floor(dayStart / 86_400_000) * 2654435761;
}

type RawFlight = Omit<Flight, "status" | "live">;

/** Gera a escala completa do dia (determinística para a data BRT de `now`). */
export function buildDaySchedule(now: number): RawFlight[] {
  const dayStart = brtDayStart(now);
  const rand = mulberry32(seedFromDay(dayStart));
  const flights: RawFlight[] = [];

  FLEET.forEach((ac, acIdx) => {
    const legsWanted = 2 + Math.floor(rand() * 3); // 2..4
    let depMin = 6 * 60 + 20 + Math.floor(rand() * 110) + acIdx * 3;
    let lastUnit = -1;
    const legs: RawFlight[] = [];

    for (let leg = 0; leg < legsWanted; leg++) {
      if (depMin > 15 * 60 + 20) break;
      depMin = Math.round(depMin / 5) * 5;

      let unitIdx = Math.floor(rand() * UNITS.length);
      if (unitIdx === lastUnit) unitIdx = (unitIdx + 1) % UNITS.length;
      lastUnit = unitIdx;

      const r = rand();
      let delay = 0;
      if (r < 0.6) delay = Math.floor(rand() * 6);
      else if (r < 0.9) delay = 8 + Math.floor(rand() * 18);
      else delay = 30 + Math.floor(rand() * 46);

      const f = rand();
      const fixed: RawFlight["fixedStatus"] =
        f < 0.045 ? "Transferido" : f < 0.065 ? "Cancelado" : undefined;

      const scheduledDep = dayStart + depMin * MIN;
      const actualDep = scheduledDep + delay * MIN;
      const flightNumber = String(500_000_000 + Math.floor(rand() * 99_999_999));

      legs.push({
        id: `${ac.prefix}-${leg + 1}`,
        flightNumber,
        prefix: ac.prefix,
        model: ac.model,
        operator: ac.operator,
        unit: UNITS[unitIdx],
        scheduledDep,
        actualDep,
        checkinOpen: scheduledDep - 60 * MIN,
        checkinClose: scheduledDep - 20 * MIN,
        arrival: actualDep + OUTBOUND_MIN * MIN,
        returnEta: actualDep + CYCLE_MIN * MIN,
        delayMin: delay,
        legIndex: leg + 1,
        legTotal: 0,
        fixedStatus: fixed,
      });

      // Próxima perna: retorno + 25..45 min de solo.
      depMin = Math.ceil((depMin + delay + CYCLE_MIN + 25 + Math.floor(rand() * 20)));
    }

    legs.forEach((l) => {
      l.legTotal = legs.length;
    });
    flights.push(...legs);
  });

  return flights.sort((a, b) => a.scheduledDep - b.scheduledDep);
}

export function computeStatus(f: RawFlight, now: number): FlightStatus {
  if (f.fixedStatus) return f.fixedStatus;
  if (now >= f.arrival) return "Pouso";
  if (now >= f.actualDep + 5 * MIN) return "Em Voo";
  if (now >= f.actualDep) return "Decolagem";
  if (f.delayMin >= 10 && now > f.scheduledDep + 5 * MIN) return "Atrasado";
  if (now >= f.checkinClose) return "Check-in Concluído";
  if (now >= f.checkinOpen) return "Check-in Aberto";
  return "Previsto";
}

export function isAirborne(s: FlightStatus): boolean {
  return s === "Em Voo" || s === "Decolagem";
}

export function isPending(s: FlightStatus): boolean {
  return (
    s === "Previsto" ||
    s === "Check-in Aberto" ||
    s === "Check-in Concluído" ||
    s === "Atrasado"
  );
}

export function isTransferredOrCancelled(s: FlightStatus): boolean {
  return s === "Transferido" || s === "Cancelado";
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : Math.round((s[mid - 1] + s[mid]) / 2);
}

export function summarize(flights: Flight[], now: number): DaySummary {
  const active = flights.filter((f) => !f.fixedStatus);
  const departed = active.filter((f) => now >= f.actualDep);
  const overdue = active.filter(
    (f) => now < f.actualDep && now > f.scheduledDep,
  );
  const delaySample = [
    ...departed.map((f) => f.delayMin),
    ...overdue.map((f) => Math.round((now - f.scheduledDep) / MIN)),
  ];

  const sortedSched = active.map((f) => f.scheduledDep).sort((a, b) => a - b);
  let paceP90: string | null = null;
  if (sortedSched.length > 0) {
    const idx = Math.min(sortedSched.length - 1, Math.ceil(sortedSched.length * 0.9) - 1);
    const p90 = sortedSched[idx];
    const rounded = Math.round(p90 / (10 * MIN)) * 10 * MIN;
    paceP90 = fmtBRT(rounded);
  }

  return {
    total: flights.length,
    landed: flights.filter((f) => f.status === "Pouso").length,
    airborne: flights.filter((f) => isAirborne(f.status)).length,
    pending: flights.filter((f) => isPending(f.status)).length,
    transferredCancelled: flights.filter((f) => isTransferredOrCancelled(f.status)).length,
    lastTakeoff: departed.length ? Math.max(...departed.map((f) => f.actualDep)) : null,
    medianDelayMin: median(delaySample),
    paceP90,
  };
}
