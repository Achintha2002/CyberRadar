"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import { useCyberStore } from "@/store/cyberStore";
import { filterEvents } from "@/lib/analytics";

const FlatMap = dynamic(
  () => import("@/components/cyber/flat-map").then((mod) => mod.FlatMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center rounded-3xl bg-[#040812]/80">
        <div className="h-full w-full animate-pulse rounded-3xl bg-white/[0.04]" />
      </div>
    ),
  }
);

const Globe = dynamic(() => import("./globe-3d").then((mod) => mod.Globe3D), { ssr: false });

export const MapStage = () => {
  const viewMode = useCyberStore((s) => s.viewMode);
  const MapView = viewMode === "globe" ? Globe : FlatMap;
  const arcs = useCyberStore((state) => state.arcs);
  const impacts = useCyberStore((state) => state.impacts);
  const events = useCyberStore((state) => state.events);
  const filters = useCyberStore((state) => state.filters);
  const highlightedEventId = useCyberStore((state) => state.highlightedEventId);
  const selected = useCyberStore((s) => s.selectedCountry);
  const setSelectedCountry = useCyberStore((state) => state.setSelectedCountry);

  const filteredIds = useMemo(
    () => new Set(filterEvents(events, filters).map((event) => event.id)),
    [events, filters]
  );

  const filteredArcs = useMemo(
    () => arcs.filter((arc) => filteredIds.has(arc.id)),
    [arcs, filteredIds]
  );
  const filteredImpacts = useMemo(
    () => impacts.filter((impact) => filteredIds.has(impact.id)),
    [impacts, filteredIds]
  );

  return (
    <div className="relative h-full w-full">
      {selected && <div className="map-selection">
        <span>Selected country</span><strong>{selected}</strong>
        <button aria-label="Clear selected country" onClick={() => setSelectedCountry(null)}>×</button>
      </div>}
      <MapView
        arcs={filteredArcs}
        impacts={filteredImpacts}
        highlightedEventId={highlightedEventId}
        onCountrySelect={setSelectedCountry}
      />
    </div>
  );
};