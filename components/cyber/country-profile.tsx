"use client";

import { useMemo } from "react";
import { Line, LineChart, ResponsiveContainer, Tooltip } from "recharts";
import { countryDetails, filterEvents } from "@/lib/analytics";
import { useCyberStore } from "@/store/cyberStore";

export function CountryProfile() {
  const country = useCyberStore((s) => s.selectedCountry);
  const events = useCyberStore((s) => s.events);
  const filters = useCyberStore((s) => s.filters);
  const simulated = useCyberStore((s) => s.sourceMeta.simulated);
  const paused = useCyberStore((s) => s.paused);
  const data = useMemo(() => country && countryDetails(filterEvents(events, filters), country), [country, events, filters]);
  if (!country || !data) return null;

  const groups = [
    { title: "Source cities", rows: data.cities },
    { title: "Outbound attack types", rows: data.types },
    { title: "Target countries", rows: data.targets },
    { title: "Recorded scenario objectives", rows: data.objectives },
  ];
  const estimate = data.nextAt === null ? null : new Date(data.nextAt);
  return (
    <section className="country-profile" aria-label="Selected country activity">
      <header><h3>{country}</h3><span>{simulated ? "Simulated telemetry" : "Stream telemetry"} · Filtered recent events</span></header>
      <div className="profile-counts">
        <p><strong>{data.outbound}</strong> outbound</p><p><strong>{data.inbound}</strong> inbound</p>
        <div role="img" aria-label="Inbound and outbound activity over the past 12 minutes">
          <ResponsiveContainer width="100%" height={38}><LineChart data={data.sparkline}>
            <Line type="linear" dataKey="value" name="Events per minute" stroke="#80f2c9" dot={false} isAnimationActive={false} /><Tooltip />
          </LineChart></ResponsiveContainer>
        </div>
      </div>
      {data.outbound > 0 ? <div className="profile-ranks">
        {groups.map(({ title, rows }) => <div key={title}>
          <h4>{title}</h4><ul>{rows.map(([name, count]) => <li key={name}><span>{name}</span><b>{count}</b></li>)}</ul>
        </div>)}
      </div> : <p>No outbound events for this country in the current selection.</p>}
      <div className="profile-timing">
        <h4>Next outbound feed event</h4>
        {paused ? <p>Stream paused.</p> : !simulated ? <p>Timing unavailable for this feed.</p> :
          estimate && data.medianGap !== null ? <>
            <p>Estimated around <strong>{estimate.toISOString().slice(11, 19)} UTC</strong> on {estimate.toISOString().slice(0, 10)}.</p>
            <small>Last observed event plus the median of {data.samples} recent gaps ({(data.medianGap / 1000).toFixed(1)} s). Simulated arrivals are random and may arrive earlier or later.</small>
          </> : <p>Waiting for five matching outbound events to estimate the simulator interval.</p>}
      </div>
    </section>
  );
}
