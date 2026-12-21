"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { feature } from "topojson-client";
import type { GlobeMethods } from "react-globe.gl";
import type { ArcDatum, ImpactDatum } from "@/store/cyberStore";
import { useCyberStore } from "@/store/cyberStore";
import { ATTACK_TYPE_COLORS } from "@/lib/constants";

const Globe = dynamic(() => import("react-globe.gl"), { ssr: false });

type Globe3DProps = {
  arcs: ArcDatum[];
  impacts: ImpactDatum[];
  highlightedEventId: string | null;
  onCountrySelect: (country: string | null) => void;
};

type CountryFeature = {
  properties?: {
    name?: string;
    NAME?: string;
    iso_a2?: string;
  };
};

export const Globe3D = ({ arcs, impacts, highlightedEventId, onCountrySelect }: Globe3DProps) => {
  const selected = useCyberStore((s) => s.selectedCountry);
  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const container = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 600, height: 400 });
  useEffect(() => {
    if (!container.current) return;
    const observer = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);
  const [countries, setCountries] = useState<CountryFeature[]>([]);

  useEffect(() => {
    const loadCountries = async () => {
      const world = await fetch("/countries-110m.json").then((response) =>
        response.json(),
      );
      const polygons = (feature(world, world.objects.countries) as unknown as { features: CountryFeature[] }).features;
      setCountries(polygons);
    };

    void loadCountries();
  }, []);

  useEffect(() => {
    const controls = globeRef.current?.controls();
    if (!controls) {
      return;
    }

    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.35;
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
  }, []);

  const ringData = useMemo(() => impacts.filter((impact) => Date.now() - impact.at < 2200), [impacts]);

  return (
    <div ref={container} className="relative h-full w-full">
      <Globe
        ref={globeRef}
        width={size.width}
        height={size.height}
        backgroundColor="rgba(0,0,0,0)"
        showAtmosphere
        atmosphereAltitude={0.2}
        atmosphereColor="#00f0ff"
        polygonsData={countries}
        polygonAltitude={0.006}
        polygonCapColor={(item: CountryFeature) => item.properties?.name === selected ? "#378a7c" : "#195961"}
        polygonStrokeColor={() => "rgba(0,240,255,0.45)"}
        polygonSideColor={() => "rgba(0,0,0,0.25)"}
        onPolygonClick={(featureItem: CountryFeature) => {
          const country = featureItem?.properties?.name ?? featureItem?.properties?.NAME ?? null;
          onCountrySelect(country);
        }}
        arcsData={arcs}
        arcColor={(arc: object) => ATTACK_TYPE_COLORS[(arc as ArcDatum).type]}
        arcDashLength={0.35}
        arcDashGap={0.6}
        arcDashInitialGap={() => Math.random()}
        arcDashAnimateTime={1700}
        arcStroke={(arc: object) => ((arc as ArcDatum).id === highlightedEventId ? 1.2 : 0.7)}
        arcAltitude={0.18}
        arcLabel={(arc: object) => {
          const item = arc as ArcDatum;
          return `${item.type}: ${item.severity}`;
        }}
        ringsData={ringData}
        ringColor={(ring: object) => ATTACK_TYPE_COLORS[(ring as ImpactDatum).type]}
        ringMaxRadius={5}
        ringResolution={32}
        ringPropagationSpeed={2.2}
        ringRepeatPeriod={700}
      />
      <div className="globe-controls-hint" role="note">Drag to rotate · scroll to zoom</div>
    </div>
  );
};
