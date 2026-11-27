"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { feature } from "topojson-client";
import type { ArcDatum, ImpactDatum } from "@/store/cyberStore";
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
  const globeRef = useRef<{ controls: () => { autoRotate: boolean; autoRotateSpeed: number; enableDamping: boolean; dampingFactor: number } } | null>(null);
  const [countries, setCountries] = useState<CountryFeature[]>([]);

  useEffect(() => {
    const loadCountries = async () => {
      const world = await fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json").then((response) =>
        response.json(),
      );
      const polygons = (feature(world, world.objects.countries) as unknown as { features: CountryFeature[] }).features;
      setCountries(polygons);
    };

    void loadCountries();
  }, []);

  useEffect(() => {
    if (!globeRef.current) {
      return;
    }

    globeRef.current.controls().autoRotate = true;
    globeRef.current.controls().autoRotateSpeed = 0.35;
    globeRef.current.controls().enableDamping = true;
    globeRef.current.controls().dampingFactor = 0.06;
  }, []);

  const ringData = useMemo(() => impacts.filter((impact) => Date.now() - impact.at < 2200), [impacts]);

  return (
    <div className="relative h-full w-full">
      <Globe
        ref={globeRef}
        width={1200}
        height={740}
        backgroundColor="rgba(0,0,0,0)"
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-night.jpg"
        bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
        showAtmosphere
        atmosphereAltitude={0.2}
        atmosphereColor="#00f0ff"
        polygonsData={countries}
        polygonAltitude={0.006}
        polygonCapColor={() => "rgba(255,255,255,0.02)"}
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
    </div>
  );
};
