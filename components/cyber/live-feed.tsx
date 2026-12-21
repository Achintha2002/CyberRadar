"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import type { AttackEvent } from "@/lib/dataSource";
import { Radio, ArrowRight, Search } from "lucide-react";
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

  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<AttackEvent | null>(null);
  const rows = useMemo(() => {
    const search = query.trim().toLowerCase();
    return filterEvents(events, filters).filter((event) =>
      [event.source.country, event.target.country, event.source.code, event.target.code,
        event.type, event.protocol, event.port, event.severity].join(" ").toLowerCase().includes(search)
    ).slice(0, 60);
  }, [events, filters, query]);

  return (
    <div>
      <h2><Radio size={18} />Event feed</h2>
      <label className="feed-search"><Search size={14} />
        <input type="search" aria-label="Search event feed" placeholder="Search country, type, port…" value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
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
              onClick={() => setSelected(event)}
              aria-haspopup="dialog"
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
      <Sheet open={selected !== null} onOpenChange={(open) => { if (!open) setSelected(null); }}>
        {selected && <SheetContent className="event-detail">
          <SheetTitle>Event details</SheetTitle>
          <SheetDescription>{selected.type} · {selected.severity} severity</SheetDescription>
          <div className="detail-route">
            <span>{selected.source.code}</span><ArrowRight aria-hidden="true" /><span>{selected.target.code}</span>
          </div>
          <dl>{[
            ["Source", selected.source.country], ["Destination", selected.target.country],
            ["Protocol", selected.protocol], ["Port", selected.port],
            ["Observed (UTC)", new Date(selected.timestamp).toISOString().replace("T", " ").replace("Z", "")],
            ["Event ID", selected.id],
          ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        </SheetContent>}
      </Sheet>
    </div>
  );
};
