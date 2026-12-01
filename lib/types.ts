export type FlightStatus =
  | "Previsto"
  | "Check-in Aberto"
  | "Check-in Concluído"
  | "Decolagem"
  | "Em Voo"
  | "Pouso"
  | "Atrasado"
  | "Transferido"
  | "Cancelado";

export type Operator = "Líder" | "Omni";

export interface MaritimeUnit {
  code: string;
  name: string;
}

export interface Flight {
  id: string;
  flightNumber: string;
  prefix: string;
  model: string;
  operator: Operator;
  unit: MaritimeUnit;
  /** Todos os horários em epoch ms (UTC). */
  scheduledDep: number;
  actualDep: number;
  checkinOpen: number;
  checkinClose: number;
  arrival: number;
  returnEta: number;
  delayMin: number;
  legIndex: number;
  legTotal: number;
  fixedStatus?: "Transferido" | "Cancelado";
  /** Status calculado no momento da consulta. */
  status: FlightStatus;
  /** Aeronave detectada no ar pela OpenSky. */
  live: boolean;
}

export interface DaySummary {
  total: number;
  landed: number;
  airborne: number;
  pending: number;
  transferredCancelled: number;
  lastTakeoff: number | null;
  medianDelayMin: number | null;
  paceP90: string | null;
}

export interface OpenSkyInfo {
  ok: boolean;
  airborneInArea: number;
  matched: number;
  error?: string;
}

export interface FlightsPayload {
  flights: Flight[];
  summary: DaySummary;
  generatedAt: number;
  source: "opensky+schedule" | "schedule";
  openSky: OpenSkyInfo;
}
