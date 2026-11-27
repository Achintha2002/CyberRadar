"use client";

import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ScrollArea } from "@/components/ui/scroll-area";
import { GlassPanel } from "@/components/cyber/glass-panel";
import { ATTACK_TYPE_COLORS, SEVERITY_COLORS } from "@/lib/constants";
import { filterEvents } from "@/lib/analytics";
import { useCyberStore } from "@/store/cyberStore";

const formatLogTime = (iso: string) =>
  new Date(iso).toLocaleTimeString([], {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

export const LiveFeed = () => {
  const events = useCyberStore((state) => state.events);
  const filters = useCyberStore((state) => state.filters);
  const highlightedEventId = useCyberStore((state) => state.highlightedEventId);
  const setHighlightedEvent = useCyberStore((state) => state.setHighlightedEvent);

  const rows = useMemo(() => filterEvents(events, filters).slice(0, 60), [events, filters]);

  return (
    <GlassPanel className="h-[46rem] p-0 md:h-[54rem]">
      <div className="border-b border-white/10 px-4 py-3 text-xs uppercase tracking-[0.25em] text-slate-300">Live Feed</div>
      <ScrollArea className="h-[42rem] px-3 py-2 md:h-[50rem]">
        <AnimatePresence initial={false}>
          {rows.map((event) => (
            <motion.button
              key={event.id}
              onMouseEnter={() => setHighlightedEvent(event.id)}
              onMouseLeave={() => setHighlightedEvent(null)}
              className={`mb-2 w-full rounded-md border p-2 text-left font-mono text-[11px] leading-relaxed transition ${
                highlightedEventId === event.id
                  ? "border-cyan-300/70 bg-cyan-400/10"
                  : "border-white/10 bg-white/[0.03] hover:border-white/30"
              }`}
              initial={{ opacity: 0, x: 25 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.26 }}
            >
              <span className="text-slate-500">[{formatLogTime(event.timestamp)}]</span>{" "}
              <span style={{ color: ATTACK_TYPE_COLORS[event.type] }}>{event.type}</span>
              <span className="text-slate-400"> | </span>
              <span className="text-slate-200">{event.source.code}</span>
              <span className="text-fuchsia-300"> → </span>
              <span className="text-slate-200">{event.target.code}</span>
              <span className="text-slate-400"> | Port {event.port} | </span>
              <span style={{ color: SEVERITY_COLORS[event.severity] }} className="font-semibold uppercase">
                {event.severity}
              </span>
            </motion.button>
          ))}
        </AnimatePresence>
      </ScrollArea>
    </GlassPanel>
  );
};
