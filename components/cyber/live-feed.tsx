"use client";

import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Radio, ArrowRight } from "lucide-react";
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
    <div>
      <h2><Radio size={18} />Event feed</h2>
      <ScrollArea className="feed-scroll px-4">
        {rows.length === 0 && <p className="py-6 text-sm text-slate-400">Waiting for matching events…</p>}
        <AnimatePresence initial={false}>
          {rows.map((event) => (
            <motion.button
              key={event.id}
              onMouseEnter={() => setHighlightedEvent(event.id)}
              onMouseLeave={() => setHighlightedEvent(null)}
              onFocus={() => setHighlightedEvent(event.id)}
              onBlur={() => setHighlightedEvent(null)}
              onClick={() => setHighlightedEvent(event.id)}
              className="event-row"
              data-highlighted={highlightedEventId === event.id}
              initial={{ opacity: 0, x: 25 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.26 }}
            >
              <span className="event-type"><i style={{ background: ATTACK_TYPE_COLORS[event.type] }} />{event.type}</span>
              <time>{formatLogTime(event.timestamp)}</time>
              <span className="event-route">{event.source.code} <ArrowRight size={12} /> {event.target.code} · {event.port}</span>
              <span className="event-severity" style={{ color: SEVERITY_COLORS[event.severity] }}>{event.severity}</span>
            </motion.button>
          ))}
        </AnimatePresence>
      </ScrollArea>
    </div>
  );
};
