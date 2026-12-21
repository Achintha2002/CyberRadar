"use client";

import { useEffect, useRef } from "react";
import { useAttackStream } from "@/hooks/useAttackStream";
import { BottomTicker } from "@/components/cyber/bottom-ticker";
import { CountryProfile } from "@/components/cyber/country-profile";
import { LiveFeed } from "@/components/cyber/live-feed";
import { MapStage } from "@/components/cyber/map-stage";
import { ControlsBar } from "@/components/cyber/controls-bar";
import { Activity, Crosshair, Globe2, Layers3, Map, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AttackBrief } from "./attack-brief";
import { IncidentNews } from "./incident-news";
import { ActivityTimeline } from "@/components/cyber/activity-timeline";
import { StatsHud } from "@/components/cyber/stats-hud";
import { TopBar } from "@/components/cyber/top-bar";
import { useCyberStore } from "@/store/cyberStore";
import { ATTACK_TYPES, SEVERITIES } from "@/lib/constants";

const ping =
  "data:audio/wav;base64,UklGRjQAAABXQVZFZm10IBAAAAABAAEAgLsAAAB3AQACABAAZGF0YRAAAAAA/////wAAAP///wAAAP///w==";

export const CyberDashboard = () => {
  useAttackStream();
  const soundEnabled = useCyberStore((state) => state.soundEnabled);
  const impacts = useCyberStore((state) => state.impacts);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio(ping);
    audioRef.current.volume = 0.18;
  }, []);

  useEffect(() => {
    if (!soundEnabled || !audioRef.current || impacts.length === 0) {
      return;
    }
    void audioRef.current.play().catch(() => undefined);
  }, [impacts, soundEnabled]);

  const events = useCyberStore((s) => s.events);
  const filters = useCyberStore((s) => s.filters);
  const viewMode = useCyberStore((s) => s.viewMode);
  const setViewMode = useCyberStore((s) => s.setViewMode);
  const total = useCyberStore((s) => s.totalToday);
  const rate = useCyberStore((s) => s.attacksPerSecond);
  const countries = new Set(events.flatMap((e) => [e.source.code, e.target.code])).size;
  const critical = events.filter((e) => e.severity === "Critical").length;
  const activeFilters = Number(filters.types.length !== ATTACK_TYPES.length)
    + Number(filters.severities.length !== SEVERITIES.length)
    + Number(filters.country !== null);
  const metrics = [
    { label: "Events today", value: total.toLocaleString(), icon: Layers3 },
    { label: "Events / second", value: rate.toFixed(1), icon: Activity },
    { label: "Recent countries", value: countries, icon: Globe2 },
    { label: "Recent critical", value: critical, icon: Crosshair },
  ];

  return (
    <div id="dashboard" className="console-shell">
      <TopBar />
      <main className="console-body" aria-labelledby="dashboard-title">
        <div className="console-title">
          <h1 id="dashboard-title">Threat <em>monitor</em></h1>
          <p>Explore global attack activity and recent events.</p>
        </div>
        <div className="metric-grid">
          {metrics.map(({ label, value, icon: Icon }) => (
            <article key={label} className="metric"><Icon size={18} aria-hidden="true" /><span>{label}</span><strong>{value}</strong></article>
          ))}
        </div>
        <details className="console-controls">
          <summary>
            <SlidersHorizontal size={16} aria-hidden="true" />
            <span>Stream controls &amp; filters</span>
            <span className="controls-hint">Pause updates, change the map, or narrow events</span>
            <span className="active-filter-count" aria-live="polite">
              {activeFilters === 0 ? "All events" : `${activeFilters} filter${activeFilters === 1 ? "" : "s"} active`}
            </span>
          </summary>
          <ControlsBar />
        </details>
        <div className="monitor-grid">
          <section id="map" className="monitor-panel" aria-labelledby="map-title">
            <div className="map-panel-heading">
              <h2 id="map-title">
                <span className="map-heading-label">
                  {viewMode === "globe" ? <Globe2 size={18} /> : <Map size={18} />}
                  Live cyber attack map
                </span>
              </h2>
              <Button
                size="sm"
                className="map-view-toggle"
                onClick={() => setViewMode(viewMode === "globe" ? "flat" : "globe")}
                aria-label={`Switch to ${viewMode === "globe" ? "2D map" : "360-degree globe"} view`}
              >
                {viewMode === "globe" ? <Map size={15} /> : <Globe2 size={15} />}
                {viewMode === "globe" ? "2D map" : "360° view"}
              </Button>
            </div>
            <div className="map-surface"><MapStage /></div>
            <CountryProfile />
          </section>
          <section id="feed" className="monitor-panel" aria-label="Recent attack events"><LiveFeed /></section>
        </div>
        <BottomTicker />
        <div className="brief-grid"><AttackBrief /><IncidentNews /></div>
        <ActivityTimeline />
        <section id="analytics" aria-labelledby="analytics-title"><h2 id="analytics-title">Threat analytics</h2><StatsHud /></section>
      </main>
    </div>
  );
};
