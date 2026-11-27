"use client";

import { useMemo } from "react";
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { GlassPanel } from "@/components/cyber/glass-panel";
import { ATTACK_TYPE_COLORS, SEVERITY_COLORS } from "@/lib/constants";
import { filterEvents, severityBreakdown, topAttackSources, topAttackTargets, typeDistribution } from "@/lib/analytics";
import { useCyberStore } from "@/store/cyberStore";

export const StatsHud = () => {
  const events = useCyberStore((state) => state.events);
  const filters = useCyberStore((state) => state.filters);
  const attacksPerSecond = useCyberStore((state) => state.attacksPerSecond);
  const totalToday = useCyberStore((state) => state.totalToday);

  const filtered = useMemo(() => filterEvents(events, filters), [events, filters]);
  const sourceTop = useMemo(() => topAttackSources(filtered), [filtered]);
  const targetTop = useMemo(() => topAttackTargets(filtered), [filtered]);
  const typeSplit = useMemo(() => typeDistribution(filtered), [filtered]);
  const severitySplit = useMemo(() => severityBreakdown(filtered), [filtered]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <GlassPanel className="p-4">
          <p className="text-[11px] uppercase tracking-[0.2em] text-slate-400">Attacks / sec</p>
          <p className="mt-2 text-3xl font-bold text-cyan-300">{attacksPerSecond.toFixed(1)}</p>
        </GlassPanel>
        <GlassPanel className="p-4">
          <p className="text-[11px] uppercase tracking-[0.2em] text-slate-400">Total Today</p>
          <p className="mt-2 text-3xl font-bold text-fuchsia-300">{totalToday.toLocaleString()}</p>
        </GlassPanel>
      </div>

      <GlassPanel className="p-4">
        <p className="mb-3 text-xs uppercase tracking-[0.2em] text-slate-300">Top Attack Sources</p>
        <div className="h-44">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sourceTop} layout="vertical" margin={{ left: 0, right: 12, top: 0, bottom: 0 }}>
              <XAxis type="number" hide />
              <YAxis type="category" width={38} dataKey="country" tick={{ fill: "#94a3b8", fontSize: 10 }} />
              <Tooltip cursor={{ fill: "rgba(148,163,184,0.12)" }} />
              <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                {sourceTop.map((row) => (
                  <Cell key={row.country} fill="#00f0ff" />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassPanel>

      <GlassPanel className="p-4">
        <p className="mb-3 text-xs uppercase tracking-[0.2em] text-slate-300">Top Targets</p>
        <div className="h-44">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={targetTop} layout="vertical" margin={{ left: 0, right: 12, top: 0, bottom: 0 }}>
              <XAxis type="number" hide />
              <YAxis type="category" width={38} dataKey="country" tick={{ fill: "#94a3b8", fontSize: 10 }} />
              <Tooltip cursor={{ fill: "rgba(148,163,184,0.12)" }} />
              <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                {targetTop.map((row) => (
                  <Cell key={row.country} fill="#ff2e9a" />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassPanel>

      <GlassPanel className="p-4">
        <p className="mb-3 text-xs uppercase tracking-[0.2em] text-slate-300">Attack Type Distribution</p>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={typeSplit} innerRadius={45} outerRadius={80} dataKey="value" nameKey="name" paddingAngle={2}>
                {typeSplit.map((entry) => (
                  <Cell key={entry.name} fill={ATTACK_TYPE_COLORS[entry.name]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </GlassPanel>

      <GlassPanel className="p-4">
        <p className="mb-4 text-xs uppercase tracking-[0.2em] text-slate-300">Severity Breakdown</p>
        <div className="space-y-2">
          {severitySplit.map((item) => {
            const max = Math.max(...severitySplit.map((value) => value.value), 1);
            const width = (item.value / max) * 100;

            return (
              <div key={item.name}>
                <div className="mb-1 flex justify-between text-xs text-slate-300">
                  <span>{item.name}</span>
                  <span>{item.value}</span>
                </div>
                <div className="h-2 rounded-full bg-white/10">
                  <div className="h-full rounded-full" style={{ width: `${width}%`, background: SEVERITY_COLORS[item.name] }} />
                </div>
              </div>
            );
          })}
        </div>
      </GlassPanel>
    </div>
  );
};
