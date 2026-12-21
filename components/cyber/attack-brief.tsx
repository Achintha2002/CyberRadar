"use client";

import { useMemo } from "react";
import { Route } from "lucide-react";
import { filterEvents } from "@/lib/analytics";
import { useCyberStore } from "@/store/cyberStore";

function rank(values: string[]) {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts].sort(([a, x], [b, y]) => y - x || a.localeCompare(b));
}

export function AttackBrief() {
  const events = useCyberStore((s) => s.events);
  const filters = useCyberStore((s) => s.filters);
  const simulated = useCyberStore((s) => s.sourceMeta.simulated);
  const rows = useMemo(() => filterEvents(events, filters), [events, filters]);
  const groups = [
    { label: "Attack types", ranks: rank(rows.map((e) => e.type)) },
    { label: "Source countries", ranks: rank(rows.map((e) => e.source.country)) },
    { label: "Target countries", ranks: rank(rows.map((e) => e.target.country)) },
  ];
  const routes = rank(rows.map((e) => e.source.country + " → " + e.target.country));
  return (
    <section id="brief" className="monitor-panel">
      <h2><Route size={18} />Attack overview</h2>
      <div className="brief-body">
        <p className="brief-caption">{simulated ? "Simulated telemetry" : "Stream telemetry"} · {rows.length} matching recent events</p>
        {rows.length ? <>
          <div className="brief-ranks">{groups.map(({ label, ranks }) => <div key={label}>
            <h3>{label}</h3>
            <ol>{ranks.slice(0, 3).map(([name, count]) => <li key={name}><span>{name}</span><b>{count}</b></li>)}</ol>
          </div>)}</div>
          <h3>Busiest routes</h3>
          <table className="route-table">
            <thead><tr><th>Source → target</th><th>Events</th></tr></thead>
            <tbody>{routes.slice(0, 5).map(([name, count]) => <tr key={name}><td>{name}</td><td>{count}</td></tr>)}</tbody>
          </table>
        </> : <p>Waiting for events matching the current filters…</p>}
      </div>
    </section>
  );
}
