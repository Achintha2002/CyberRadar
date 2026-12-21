"use client";

import { useMemo, useState } from "react";
import { Activity } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { filterEvents } from "@/lib/analytics";
import { useCyberStore } from "@/store/cyberStore";

const binCount = 30;
const timeLabel = (ms: number) => new Date(ms).toISOString().slice(11, 19);

export function ActivityTimeline() {
  const events = useCyberStore((s) => s.events);
  const filters = useCyberStore((s) => s.filters);
  const [minutes, setMinutes] = useState(5);
  const { bins, count, critical } = useMemo(() => {
    const end = events.reduce((latest, e) => Math.max(latest, Date.parse(e.timestamp)), 0);
    const width = minutes * 60000 / binCount;
    const start = end - width * binCount;
    const bins = Array.from({ length: binCount }, (_, i) => ({
      time: start + i * width, other: 0, critical: 0,
    }));
    let count = 0;
    let critical = 0;
    for (const event of filterEvents(events, filters)) {
      const at = Date.parse(event.timestamp);
      if (at <= start || at > end) continue;
      const bin = bins[Math.ceil((at - start) / width) - 1];
      if (event.severity === "Critical") {
        bin.critical++;
        critical++;
      } else {
        bin.other++;
      }
      count++;
    }
    return { bins, count, critical };
  }, [events, filters, minutes]);

  return (
    <section className="timeline monitor-panel" aria-label="Event activity timeline">
      <header>
        <h2><Activity size={18} />Event activity</h2>
        <div className="range-switch" role="group" aria-label="Activity time range">
          {[1, 5, 15].map((range) => (
            <button key={range} aria-pressed={minutes === range} onClick={() => setMinutes(range)}>{range} min</button>
          ))}
        </div>
      </header>
      <div className="timeline-content">
        <div className="timeline-summary">
          <strong>{count.toLocaleString()}</strong>
          <span>matching events</span>
          <small>{critical} critical</small>
        </div>
        <div className="timeline-chart">
          {count ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bins} margin={{ top: 5, right: 6, bottom: 0, left: 0 }}>
                <CartesianGrid stroke="#27383d" vertical={false} strokeDasharray="3 5" />
                <XAxis dataKey="time" tickFormatter={timeLabel} minTickGap={50} tick={{ fill: "#a9bdbe", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} width={26} tick={{ fill: "#a9bdbe", fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip labelFormatter={(value) => timeLabel(Number(value)) + " UTC"} contentStyle={{ background: "#122024", borderColor: "#375053" }} cursor={{ fill: "#ffffff0b" }} />
                <Bar dataKey="other" name="Other severities" stackId="events" fill="#59ceb0" isAnimationActive={false} />
                <Bar dataKey="critical" name="Critical" stackId="events" fill="#ff8a9a" isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p>No matching events in this interval.</p>}
        </div>
      </div>
      <footer>UTC · Recent event buffer · Window ends at the latest received event</footer>
    </section>
  );
}
