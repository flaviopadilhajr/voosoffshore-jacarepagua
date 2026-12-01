"use client";

import { Plane, Search, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { unitLabel } from "@/lib/fleet";
import type { Flight, FlightsPayload } from "@/lib/types";
import { cn } from "@/lib/utils";
import FlightDrawer from "./FlightDrawer";
import FlightRow from "./FlightRow";
import Header from "./Header";
import KpiGrid from "./KpiGrid";

type TabKey = "todos" | "voo" | "previstos" | "pousados" | "transferidos";

const TABS: { key: TabKey; label: string; match: (f: Flight) => boolean }[] = [
  { key: "todos", label: "Todos", match: () => true },
  {
    key: "voo",
    label: "Em Voo",
    match: (f) => f.status === "Em Voo" || f.status === "Decolagem",
  },
  {
    key: "previstos",
    label: "Previstos / Check-in",
    match: (f) =>
      f.status === "Previsto" ||
      f.status === "Check-in Aberto" ||
      f.status === "Check-in Concluído" ||
      f.status === "Atrasado",
  },
  { key: "pousados", label: "Pousados", match: (f) => f.status === "Pouso" },
  {
    key: "transferidos",
    label: "Transferidos",
    match: (f) => f.status === "Transferido" || f.status === "Cancelado",
  },
];

const POLL_MS = 60_000;

function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

function searchBlob(f: Flight): string {
  return normalize(
    [f.unit.code, f.unit.name, unitLabel(f.unit), f.prefix, f.prefix.replace("-", ""), f.flightNumber, f.operator, f.model].join(" "),
  );
}

export default function Dashboard({ initial }: { initial: FlightsPayload }) {
  const [payload, setPayload] = useState<FlightsPayload>(initial);
  const [now, setNow] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<TabKey>("todos");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/flights", { cache: "no-store" });
      if (res.ok) setPayload((await res.json()) as FlightsPayload);
    } catch {
      /* mantém os dados atuais; tenta de novo no próximo ciclo */
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    setNow(Date.now());
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    const poll = setInterval(() => void refresh(), POLL_MS);
    return () => clearInterval(poll);
  }, [refresh]);

  const counts = useMemo(() => {
    const c = {} as Record<TabKey, number>;
    for (const t of TABS) c[t.key] = payload.flights.filter(t.match).length;
    return c;
  }, [payload.flights]);

  const visible = useMemo(() => {
    const matcher = TABS.find((t) => t.key === tab)?.match ?? (() => true);
    const q = normalize(query.trim());
    return payload.flights.filter((f) => matcher(f) && (!q || searchBlob(f).includes(q)));
  }, [payload.flights, tab, query]);

  const selected = selectedId ? payload.flights.find((f) => f.id === selectedId) : undefined;
  const clock = now ?? payload.generatedAt;

  const sourceLabel =
    payload.source === "opensky+schedule"
      ? `OpenSky: ${payload.openSky.airborneInArea} aeronaves no ar na região · escala SBJR`
      : "Escala SBJR (OpenSky indisponível)";

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:py-8">
      <Header
        now={now}
        lastSync={payload.generatedAt}
        refreshing={refreshing}
        onRefresh={() => void refresh()}
        sourceLabel={sourceLabel}
      />

      <KpiGrid summary={payload.summary} />

      <section aria-label="Filtros" className="space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition",
                  tab === t.key
                    ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-300"
                    : "border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-600",
                )}
              >
                {t.label}
                <span
                  className={cn(
                    "rounded-md px-1.5 py-0.5 text-xs tabular-nums",
                    tab === t.key ? "bg-emerald-500/20" : "bg-slate-800 text-slate-400",
                  )}
                >
                  {counts[t.key]}
                </span>
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-96">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar: P-70, PR-JBQ, nº do voo, Líder/Omni…"
              className="w-full rounded-lg border border-slate-800 bg-slate-900/80 py-2 pl-9 pr-9 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500/60 focus:outline-none focus:ring-1 focus:ring-emerald-500/40"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Limpar busca"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </section>

      <section aria-label="Lista de voos" className="space-y-2">
        {visible.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-800 py-14 text-slate-500">
            <Plane className="h-8 w-8" />
            <p className="text-sm">Nenhum voo encontrado para este filtro.</p>
          </div>
        ) : (
          visible.map((f) => <FlightRow key={f.id} flight={f} onSelect={setSelectedId} />)
        )}
      </section>

      <footer className="pb-4 pt-2 text-center text-xs text-slate-600">
        Atualização automática a cada 60 s · Horários em BRT (UTC−3) · Escala indicativa, não substitui
        fontes oficiais de operação.
      </footer>

      {selected && (
        <FlightDrawer
          flight={selected}
          allFlights={payload.flights}
          now={clock}
          onClose={() => setSelectedId(null)}
          onSelect={setSelectedId}
        />
      )}
    </main>
  );
}
