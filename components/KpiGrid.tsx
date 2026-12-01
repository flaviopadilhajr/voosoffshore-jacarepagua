import {
  Activity,
  Gauge,
  Plane,
  PlaneLanding,
  PlaneTakeoff,
  Repeat,
  Timer,
  Hourglass,
  ListChecks,
} from "lucide-react";
import type { ComponentType } from "react";
import type { DaySummary } from "@/lib/types";
import { cn, fmtBRT } from "@/lib/utils";

interface CardProps {
  label: string;
  value: string | number;
  Icon: ComponentType<{ className?: string }>;
  tone: string;
}

function KpiCard({ label, value, Icon, tone }: CardProps) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
          {label}
        </span>
        <Icon className={cn("h-4 w-4", tone)} />
      </div>
      <div className={cn("mt-2 text-3xl font-bold tabular-nums", tone)}>{value}</div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  hint,
  Icon,
}: {
  label: string;
  value: string;
  hint?: string;
  Icon: ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/80 p-4">
      <div className="rounded-lg bg-slate-800 p-2">
        <Icon className="h-5 w-5 text-slate-300" />
      </div>
      <div className="min-w-0">
        <div className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</div>
        <div className="text-lg font-semibold text-white">{value}</div>
        {hint && <div className="truncate text-xs text-slate-500">{hint}</div>}
      </div>
    </div>
  );
}

export default function KpiGrid({ summary }: { summary: DaySummary }) {
  return (
    <section aria-label="Resumo do dia" className="space-y-3">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <KpiCard label="Total de voos hoje" value={summary.total} Icon={ListChecks} tone="text-white" />
        <KpiCard label="Pousados" value={summary.landed} Icon={PlaneLanding} tone="text-sky-300" />
        <KpiCard label="Em voo agora" value={summary.airborne} Icon={Plane} tone="text-emerald-300" />
        <KpiCard
          label="Pendentes / check-in"
          value={summary.pending}
          Icon={Hourglass}
          tone="text-amber-300"
        />
        <KpiCard
          label="Transferidos + cancelados"
          value={summary.transferredCancelled}
          Icon={Repeat}
          tone="text-violet-300"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <MetricCard
          label="Última decolagem"
          value={summary.lastTakeoff ? fmtBRT(summary.lastTakeoff) : "—"}
          hint="Horário de Brasília"
          Icon={PlaneTakeoff}
        />
        <MetricCard
          label="Atraso mediano do dia"
          value={summary.medianDelayMin !== null ? `${summary.medianDelayMin} min` : "—"}
          hint="Voos que já decolaram ou estão atrasados"
          Icon={Timer}
        />
        <MetricCard
          label="Ritmo operacional"
          value={summary.paceP90 ? `90% das decolagens até ~${summary.paceP90}` : "—"}
          hint="Percentil 90 da escala do dia"
          Icon={summary.paceP90 ? Gauge : Activity}
        />
      </div>
    </section>
  );
}
