import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

const BRT_OFFSET_MS = 3 * 60 * 60 * 1000;
const pad = (n: number): string => String(n).padStart(2, "0");

/** Horário de Brasília (UTC-3, sem horário de verão). */
export function fmtBRT(ms: number, withSeconds = false): string {
  const d = new Date(ms - BRT_OFFSET_MS);
  const base = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
  return withSeconds ? `${base}:${pad(d.getUTCSeconds())}` : base;
}

export function fmtUTC(ms: number, withSeconds = false): string {
  const d = new Date(ms);
  const base = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
  return withSeconds ? `${base}:${pad(d.getUTCSeconds())}` : base;
}

/** Meia-noite de Brasília do dia de `ms`, em epoch ms UTC. */
export function brtDayStart(ms: number): number {
  const shifted = ms - BRT_OFFSET_MS;
  const dayStartShifted = shifted - (((shifted % 86400000) + 86400000) % 86400000);
  return dayStartShifted + BRT_OFFSET_MS;
}

export function fmtDateBRT(ms: number): string {
  const d = new Date(ms - BRT_OFFSET_MS);
  return `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
}

export function fmtDuration(min: number): string {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return h > 0 ? `${h}h${pad(m)}` : `${m} min`;
}
