"use client";

import { useMemo } from "react";
import { useCyberStore } from "@/store/cyberStore";
import { ATTACK_TYPE_COLORS } from "@/lib/constants";
import { filterEvents } from "@/lib/analytics";

export const BottomTicker = () => {
  const ticker = useCyberStore((state) => state.latestTicker);
  const filters = useCyberStore((state) => state.filters);

  const rows = useMemo(() => filterEvents(ticker, filters), [ticker, filters]);

  return (
    <div className="overflow-hidden border-t border-white/10 bg-black/30 py-2">
      <div className="animate-marquee whitespace-nowrap font-mono text-xs text-slate-300">
        {rows.map((event) => (
          <span key={event.id} className="mx-5 inline-flex items-center gap-2">
            <span className="text-slate-500">[{new Date(event.timestamp).toLocaleTimeString()}]</span>
            <span style={{ color: ATTACK_TYPE_COLORS[event.type] }}>{event.type}</span>
            <span>{event.source.code}→{event.target.code}</span>
            <span>:{event.port}</span>
          </span>
        ))}
      </div>
    </div>
  );
};
