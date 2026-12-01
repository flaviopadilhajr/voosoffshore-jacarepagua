"use client";

import { ArrowRight, X } from "lucide-react";
import { useEffect } from "react";
import { CYCLE_MIN, unitLabel } from "@/lib/fleet";
import type { Flight } from "@/lib/types";
import { cn, fmtBRT, fmtDuration } from "@/lib/utils";
import StatusBadge from "./StatusBadge";

interface Props {
  flight: Flight;
  allFlights: Flight[];
  now: number;
  onClose: () => void;
  onSelect: (id: string) => void;
}

interface Step {
  title: string;
  detail: string;
  time: number;
  tag: string;
}

export default function FlightDrawer({ flight: f, allFlights, now, onClose, onSelect }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const skipped = f.fixedStatus !== undefined;
  const departed = now >= f.actualDep;

  const steps: Step[] = [
    {
      title: "Abertura de check-in",
      detail: "Apresentação dos passageiros no terminal",
      time: f.checkinOpen,
      tag: now >= f.checkinOpen ? "Realizado" : "Previsto",
    },
    {
      title: "Fechamento de check-in",
      detail: "Fim do embarque de passageiros e bagagem",
      time: f.checkinClose,
      tag: now >= f.checkinClose ? "Realizado" : "Previsto",
    },
    {
      title: "Decolagem em SBJR",
      detail: departed ? "Decolagem real" : "Decolagem prevista",
      time: f.actualDep,
      tag: departed ? "Real" : "Previsto",
    },
    {
      title: `Pouso em ${f.unit.code}`,
      detail: unitLabel(f.unit),
      time: f.arrival,
      tag: now >= f.arrival ? "Realizado" : "Previsto",
    },
    {
      title: "Retorno previsto a Jacarepaguá",
      detail: `Ciclo médio da rota: ${fmtDuration(CYCLE_MIN)}`,
      time: f.returnEta,
      tag: now >= f.returnEta ? "Concluído" : "Previsto",
    },
  ];

  const currentIdx = steps.findIndex((s) => now < s.time);
  const sameAircraft = allFlights
    .filter((o) => o.prefix === f.prefix)
    .sort((a, b) => a.scheduledDep - b.scheduledDep);

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Linha do tempo do voo">
      <button
        type="button"
        aria-label="Fechar"
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      <aside className="animate-slide-in absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-slate-950 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 p-5">
          <div className="min-w-0">
            <div className="font-mono text-sm text-slate-400">#{f.flightNumber}</div>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="font-mono text-xl font-bold text-white">{f.prefix}</span>
              <span className="text-sm text-slate-400">
                {f.model} · {f.operator}
              </span>
            </div>
            <div className="mt-2 flex items-center gap-2 text-sm text-slate-200">
              <span className="font-mono font-semibold">SBJR</span>
              <ArrowRight className="h-4 w-4 text-slate-500" />
              <span className="truncate">{unitLabel(f.unit)}</span>
            </div>
            <div className="mt-3">
              <StatusBadge status={f.status} />
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar painel"
            className="rounded-lg border border-slate-800 p-2 text-slate-400 hover:bg-slate-900 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Linha do tempo
          </h2>

          {skipped && (
            <div className="mb-4 rounded-lg border border-slate-800 bg-slate-900/80 p-3 text-sm text-slate-300">
              Este voo foi marcado como <strong>{f.fixedStatus}</strong>. Os horários abaixo são os
              da programação original.
            </div>
          )}

          <ol className="relative space-y-5 border-l border-slate-800 pl-6">
            {steps.map((s, i) => {
              const done = !skipped && now >= s.time;
              const current = !skipped && i === currentIdx;
              return (
                <li key={s.title} className="relative">
                  <span
                    className={cn(
                      "absolute -left-[31px] top-1 flex h-3 w-3 rounded-full border-2",
                      done && "border-emerald-400 bg-emerald-400",
                      current && "border-emerald-300 bg-slate-950 ring-4 ring-emerald-400/20",
                      !done && !current && "border-slate-600 bg-slate-950",
                    )}
                  />
                  <div className="flex items-baseline justify-between gap-3">
                    <span
                      className={cn(
                        "text-sm font-medium",
                        done ? "text-white" : current ? "text-emerald-300" : "text-slate-400",
                      )}
                    >
                      {s.title}
                    </span>
                    <span
                      className={cn(
                        "font-mono text-sm tabular-nums",
                        i === 2 && f.delayMin >= 10 && !skipped ? "text-amber-300" : "text-slate-200",
                      )}
                    >
                      {fmtBRT(s.time)}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center justify-between gap-3 text-xs text-slate-500">
                    <span className="truncate">{s.detail}</span>
                    <span className="shrink-0 uppercase tracking-wider">{skipped ? "Original" : s.tag}</span>
                  </div>
                  {i === 2 && f.delayMin >= 10 && !skipped && (
                    <div className="mt-1 text-xs text-amber-300">
                      Programado {fmtBRT(f.scheduledDep)} · atraso de {f.delayMin} min
                    </div>
                  )}
                </li>
              );
            })}
          </ol>

          <h2 className="mb-3 mt-8 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Pernas de {f.prefix} hoje ({sameAircraft.length})
          </h2>
          <ul className="space-y-2">
            {sameAircraft.map((o) => (
              <li key={o.id}>
                <button
                  type="button"
                  onClick={() => onSelect(o.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg border p-3 text-left text-sm transition",
                    o.id === f.id
                      ? "border-emerald-500/40 bg-emerald-500/5"
                      : "border-slate-800 bg-slate-900/60 hover:border-slate-600",
                  )}
                >
                  <span className="font-mono text-slate-300">{fmtBRT(o.scheduledDep)}</span>
                  <span className="text-xs text-slate-500">
                    {o.legIndex}º/{o.legTotal}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-slate-200">{unitLabel(o.unit)}</span>
                  <StatusBadge status={o.status} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
