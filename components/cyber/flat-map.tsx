"use client";

import { useState } from "react";
import { ComposableMap, Geographies, Geography, Line, Marker } from "react-simple-maps";
import { Globe2 } from "lucide-react";
import type { ArcDatum, ImpactDatum } from "@/store/cyberStore";
import { useCyberStore } from "@/store/cyberStore";
import { ATTACK_TYPE_COLORS } from "@/lib/constants";

type FlatMapProps = {
  arcs: ArcDatum[];
  impacts: ImpactDatum[];
  highlightedEventId: string | null;
  onCountrySelect: (country: string | null) => void;
};

const geographyUrl = "/countries-110m.json";

export const FlatMap = ({
  arcs,
  impacts,
  highlightedEventId,
  onCountrySelect,
}: FlatMapProps) => {
  const selected = useCyberStore((s) => s.selectedCountry);
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[radial-gradient(circle_at_50%_45%,rgba(0,240,255,0.08),transparent_65%)]">
      {/* Top-Left World Coverage & Hovered Country HUD */}
      <div className="pointer-events-none absolute left-4 top-4 z-10 flex flex-wrap items-center gap-2">
        <div className="cyber-glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-cyan-200">
          <Globe2 className="h-3.5 w-3.5 text-cyan-300" />
          <span>EQUAL EARTH</span>
        </div>

        {!selected && hoveredCountry && (
          <div className="cyber-glass rounded-full border-cyan-300/40 px-3.5 py-1.5 font-mono text-xs font-medium text-white shadow-[0_0_20px_rgba(0,240,255,0.25)]">
            {hoveredCountry}
          </div>
        )}
      </div>

      {/* Bottom-Left Legend Strip */}
      <div className="cyber-glass pointer-events-none absolute bottom-4 left-4 z-10 hidden items-center gap-4 rounded-xl px-3.5 py-2 font-mono text-[11px] text-slate-300 sm:flex">
        <span className="tabular-nums-hud">
          ARCS: <strong className="text-cyan-300">{arcs.length}</strong>
        </span>
        <span className="h-3 w-px bg-white/15" />
        <span className="tabular-nums-hud">
          IMPACTS: <strong className="text-rose-300">{impacts.length}</strong>
        </span>
        <span className="hidden h-3 w-px bg-white/15 md:inline-block" />
        <span className="hidden text-slate-400 md:inline">
          Click any country to inspect
        </span>
      </div>

      <ComposableMap
        width={800}
        height={425}
        projection="geoEqualEarth"
        projectionConfig={{ scale: 142, center: [10, 12] }}
        className="h-full w-full"
        style={{ width: "100%", height: "100%", background: "transparent" }}
      >
        <defs>
          <pattern id="country-dots" width="3.3" height="3.3" patternUnits="userSpaceOnUse">
            <rect width="3.3" height="3.3" fill="#133842" />
            <circle cx="1.6" cy="1.6" r="0.72" fill="#499399" />
          </pattern>
        </defs>
        <Geographies geography={geographyUrl}>
          {({ geographies }) =>
            geographies.map((geo) => {
              const properties = (geo.properties ?? {}) as Record<string, unknown>;
              const country = typeof properties.name === "string" ? properties.name : null;
              const isHovered = Boolean(country && hoveredCountry === country);

              return (
                <Geography
                  key={geo.rsmKey}
                  aria-label={country ?? undefined}
                  role="button"
                  tabIndex={0}
                  aria-pressed={selected === country}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onCountrySelect(country); }
                  }}
                  geography={geo}
                  onMouseEnter={() => setHoveredCountry(country)}
                  onMouseLeave={() =>
                    setHoveredCountry((prev) => (prev === country ? null : prev))
                  }
                  onClick={() => {
                    onCountrySelect(country);
                  }}
                  style={{
                    fill: selected === country ? "#378a7c" : isHovered
                      ? "rgba(0, 240, 255, 0.22)"
                      : "url(#country-dots)",
                    stroke: isHovered
                      ? "rgba(103, 232, 249, 0.92)"
                      : "rgba(0, 240, 255, 0.34)",
                    strokeWidth: isHovered ? 0.9 : 0.55,
                    outline: "none",
                    cursor: "pointer",
                    transition: "fill 160ms ease, stroke 160ms ease",
                  }}
                />
              );
            })
          }
        </Geographies>

        {arcs.map((arc) => {
          const isHighlighted = arc.id === highlightedEventId;
          const color = ATTACK_TYPE_COLORS[arc.type];

          return (
            <Line
              key={arc.id}
              pointerEvents="none"
              from={[arc.startLng, arc.startLat]}
              to={[arc.endLng, arc.endLat]}
              stroke={color}
              strokeWidth={isHighlighted ? 2.1 : 1.05}
              strokeLinecap="round"
              strokeOpacity={isHighlighted ? 1 : 0.78}
            />
          );
        })}

        {impacts.slice(0, 40).map((impact) => {
          const color = ATTACK_TYPE_COLORS[impact.type];
          const isHighlighted = impact.id === highlightedEventId;

          return (
            <Marker pointerEvents="none" key={impact.id} coordinates={[impact.lng, impact.lat]}>
              <circle
                r={isHighlighted ? 6.5 : 4.4}
                fill="none"
                stroke={color}
                strokeWidth={0.9}
                opacity={0.55}
              />
              <circle
                r={isHighlighted ? 3.4 : 2.3}
                fill={color}
                opacity={0.95}
              />
            </Marker>
          );
        })}
      </ComposableMap>
    </div>
  );
};