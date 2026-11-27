"use client";

import { ComposableMap, Geographies, Geography, Line, Marker } from "react-simple-maps";
import type { ArcDatum, ImpactDatum } from "@/store/cyberStore";
import { ATTACK_TYPE_COLORS } from "@/lib/constants";

type FlatMapProps = {
  arcs: ArcDatum[];
  impacts: ImpactDatum[];
  highlightedEventId: string | null;
  onCountrySelect: (country: string | null) => void;
};

const geographyUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

export const FlatMap = ({ arcs, impacts, highlightedEventId, onCountrySelect }: FlatMapProps) => {
  return (
    <div className="h-full w-full">
      <ComposableMap
        projection="geoEqualEarth"
        className="h-full w-full"
        style={{ width: "100%", height: "100%", background: "transparent" }}
      >
        <Geographies geography={geographyUrl}>
          {({ geographies }) =>
            geographies.map((geo) => (
              <Geography
                key={geo.rsmKey}
                geography={geo}
                onClick={() => {
                  const properties = (geo.properties ?? {}) as Record<string, unknown>;
                  const country = typeof properties.name === "string" ? properties.name : null;
                  onCountrySelect(country);
                }}
                style={{
                  default: { fill: "rgba(148,163,184,0.08)", stroke: "rgba(0,240,255,0.35)", strokeWidth: 0.4 },
                  hover: { fill: "rgba(56,189,248,0.2)", stroke: "rgba(0,240,255,0.8)", strokeWidth: 0.6 },
                  pressed: { fill: "rgba(56,189,248,0.3)", stroke: "rgba(0,240,255,1)", strokeWidth: 0.8 },
                } as any}
              />
            ))
          }
        </Geographies>

        {arcs.map((arc) => (
          <Line
            key={arc.id}
            from={[arc.startLng, arc.startLat]}
            to={[arc.endLng, arc.endLat]}
            stroke={ATTACK_TYPE_COLORS[arc.type]}
            strokeWidth={arc.id === highlightedEventId ? 1.4 : 0.8}
            strokeLinecap="round"
            strokeOpacity={0.75}
          />
        ))}

        {impacts.slice(0, 40).map((impact) => (
          <Marker key={impact.id} coordinates={[impact.lng, impact.lat]}>
            <circle r={2.3} fill={ATTACK_TYPE_COLORS[impact.type]} opacity={0.8} />
          </Marker>
        ))}
      </ComposableMap>
    </div>
  );
};
