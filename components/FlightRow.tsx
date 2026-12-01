import { ArrowRight, ChevronRight, Radio } from "lucide-react";
import { unitLabel } from "@/lib/fleet";
import type { Flight } from "@/lib/types";
import { cn, fmtBRT } from "@/lib/utils";
import StatusBadge from "./StatusBadge";

export function actualTimeTone(f: Flight): string {
  if (f.status === "Cancelado" || f.status === "Transferido") return "text-slate-500 line-through";
  if (f.status === "Decolagem" || f.status === "Em Voo" || f.status === "Pouso")
    return "text-emerald-300";
  if (f.status === "Atrasado" || f.delayMin >= 10) return "text-amber-300";
  return "text-slate-300";
}

export default function FlightRow({
  flight: f,
  onSelect,
}: {
  flight: Flight;
  onSelect: (id: string) => void;
}) {
  const departed = f.status === "Decolagem" || f.status === "Em Voo" || f.status === "Pouso";

  return (
    <button
      type="button"
      onClick={() => onSelect(f.id)}
      className="group grid w-full grid-cols-1 gap-3 rounded-xl border border-slate-800 bg-slate-900/80 p-4 text-left transition hover:border-slate-600 hover:bg-slate-900 md:grid-cols-[130px_1.4fr_1.2fr_auto_auto] md:items-center"
    >
      {/* Horários */}
      <div className="flex items-baseline gap-3 md:block">
        <div>
          <div className="text-[10px] uppercase tracking-wider text-slate-500">Programado</div>
          <div className="font-mono text-lg tabular-nums text-slate-200">
            {fmtBRT(f.scheduledDep)}
          </div>
        </div>
        <div className="md:mt-1">
          <div className="text-[10px] uppercase tracking-wider text-slate-500">
            {departed ? "Real" : "Estimado"}
          </div>
          <div className={cn("font-mono text-lg tabular-nums", actualTimeTone(f))}>
            {fmtBRT(f.actualDep)}
            {f.delayMin >= 10 && !f.fixedStatus && (
              <span className="ml-1.5 text-xs">+{f.delayMin}m</span>
            )}
          </div>
        </div>
      </div>

      {/* Identificação */}
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-mono text-sm font-semibold text-white">#{f.flightNumber}</span>
          <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-xs text-slate-200">
            {f.prefix}
          </span>
          <span className="text-xs text-slate-400">{f.model}</span>
          <span className="text-xs text-slate-500">·</span>
          <span className="text-xs text-slate-300">{f.operator}</span>
          {f.live && (
            <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
              <Radio className="h-3 w-3" /> RADAR
            </span>
          )}
        </div>
        <div className="mt-1.5 inline-flex items-center rounded-md bg-slate-800/70 px-2 py-0.5 text-xs text-slate-300">
          ✈ {f.legIndex}º/{f.legTotal} desta aeronave hoje
        </div>
      </div>

      {/* Rota */}
      <div className="flex items-center gap-2 text-sm text-slate-200">
        <span className="font-mono font-semibold">SBJR</span>
        <ArrowRight className="h-4 w-4 shrink-0 text-slate-500" />
        <span className="min-w-0 truncate">{unitLabel(f.unit)}</span>
      </div>

      <StatusBadge status={f.status} className="justify-self-start md:justify-self-end" />
      <ChevronRight className="hidden h-4 w-4 text-slate-600 transition group-hover:text-slate-300 md:block" />
    </button>
  );
}
