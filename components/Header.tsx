import { RefreshCw } from "lucide-react";
import { cn, fmtBRT, fmtDateBRT, fmtUTC } from "@/lib/utils";

interface Props {
  now: number | null;
  lastSync: number;
  refreshing: boolean;
  onRefresh: () => void;
  sourceLabel: string;
}

export default function Header({ now, lastSync, refreshing, onRefresh, sourceLabel }: Props) {
  return (
    <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <div className="mb-2 flex items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-bold tracking-widest text-emerald-400">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            LIVE
          </span>
          <span className="text-xs text-slate-500">{sourceLabel}</span>
        </div>
        <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
          Painel de Voos Offshore · Jacarepaguá (SBJR)
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          {now ? fmtDateBRT(now) : "—"} · Operação de helicópteros offshore
        </p>
      </div>

      <div className="flex flex-wrap items-stretch gap-3">
        <Clock label="BRT · Brasília" value={now ? fmtBRT(now, true) : "--:--:--"} accent />
        <Clock label="UTC" value={now ? fmtUTC(now, true) : "--:--:--"} />
        <div className="flex min-w-[170px] items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-2">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Última sincronização
            </div>
            <div className="font-mono text-lg text-slate-200">{fmtBRT(lastSync, true)}</div>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            aria-label="Atualizar agora"
            className="rounded-lg border border-slate-700 p-2 text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin")} />
          </button>
        </div>
      </div>
    </header>
  );
}

function Clock({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-2">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </div>
      <div
        className={cn(
          "font-mono text-2xl tabular-nums",
          accent ? "text-emerald-300" : "text-slate-200",
        )}
      >
        {value}
      </div>
    </div>
  );
}
