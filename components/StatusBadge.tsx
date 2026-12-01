import {
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Clock,
  PlaneLanding,
  PlaneTakeoff,
  Plane,
  Repeat,
  TimerOff,
  XCircle,
} from "lucide-react";
import type { ComponentType } from "react";
import type { FlightStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STYLES: Record<
  FlightStatus,
  { cls: string; Icon: ComponentType<{ className?: string }> }
> = {
  Previsto: { cls: "bg-slate-800 text-slate-300 border-slate-700", Icon: Clock },
  "Check-in Aberto": {
    cls: "bg-cyan-500/10 text-cyan-300 border-cyan-500/30",
    Icon: ClipboardList,
  },
  "Check-in Concluído": {
    cls: "bg-indigo-500/10 text-indigo-300 border-indigo-500/30",
    Icon: ClipboardCheck,
  },
  Decolagem: {
    cls: "bg-emerald-500/20 text-emerald-200 border-emerald-400/50",
    Icon: PlaneTakeoff,
  },
  "Em Voo": {
    cls: "bg-emerald-500/10 text-emerald-300 border-emerald-500/40",
    Icon: Plane,
  },
  Pouso: { cls: "bg-sky-500/10 text-sky-300 border-sky-500/30", Icon: PlaneLanding },
  Atrasado: {
    cls: "bg-amber-500/10 text-amber-300 border-amber-500/40",
    Icon: TimerOff,
  },
  Transferido: {
    cls: "bg-violet-500/10 text-violet-300 border-violet-500/30",
    Icon: Repeat,
  },
  Cancelado: { cls: "bg-rose-500/10 text-rose-300 border-rose-500/30", Icon: XCircle },
};

export default function StatusBadge({
  status,
  className,
}: {
  status: FlightStatus;
  className?: string;
}) {
  const { cls, Icon } = STYLES[status] ?? {
    cls: "bg-slate-800 text-slate-300 border-slate-700",
    Icon: CheckCircle2,
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium",
        cls,
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {status}
    </span>
  );
}
