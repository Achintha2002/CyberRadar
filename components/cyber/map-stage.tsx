"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import { useCyberStore } from "@/store/cyberStore";
import { filterEvents } from "@/lib/analytics";

const Globe3D = dynamic(() => import("@/components/cyber/globe-3d").then((mod) => mod.Globe3D), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-3xl bg-white/5" />,
});

const FlatMap = dynamic(() => import("@/components/cyber/flat-map").then((mod) => mod.FlatMap), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-3xl bg-white/5" />,
});

export const MapStage = () => {
  const viewMode = useCyberStore((state) => state.viewMode);
  const arcs = useCyberStore((state) => state.arcs);
  const impacts = useCyberStore((state) => state.impacts);
  const events = useCyberStore((state) => state.events);
  const filters = useCyberStore((state) => state.filters);
  const highlightedEventId = useCyberStore((state) => state.highlightedEventId);
  const setSelectedCountry = useCyberStore((state) => state.setSelectedCountry);

  const filteredIds = useMemo(() => new Set(filterEvents(events, filters).map((event) => event.id)), [events, filters]);

  const filteredArcs = useMemo(() => arcs.filter((arc) => filteredIds.has(arc.id)), [arcs, filteredIds]);
  const filteredImpacts = useMemo(() => impacts.filter((impact) => filteredIds.has(impact.id)), [impacts, filteredIds]);

  if (viewMode === "flat") {
    return (
      <FlatMap
        arcs={filteredArcs}
        impacts={filteredImpacts}
        highlightedEventId={highlightedEventId}
        onCountrySelect={setSelectedCountry}
      />
    );
  }

  return (
    <Globe3D
      arcs={filteredArcs}
      impacts={filteredImpacts}
      highlightedEventId={highlightedEventId}
      onCountrySelect={setSelectedCountry}
    />
  );
};
