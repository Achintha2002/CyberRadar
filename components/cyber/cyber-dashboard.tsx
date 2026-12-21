"use client";

import { useEffect, useRef } from "react";
import { useAttackStream } from "@/hooks/useAttackStream";
import { BottomTicker } from "@/components/cyber/bottom-ticker";
import { CountryDetailsDrawer } from "@/components/cyber/country-details-drawer";
import { LiveFeed } from "@/components/cyber/live-feed";
import { MapStage } from "@/components/cyber/map-stage";
import { ControlsBar } from "@/components/cyber/controls-bar";
import { Activity, Crosshair, Globe2, Layers3, SlidersHorizontal } from "lucide-react";
import { AttackBrief } from "./attack-brief";
import { IncidentNews } from "./incident-news";
import { ActivityTimeline } from "@/components/cyber/activity-timeline";
import { StatsHud } from "@/components/cyber/stats-hud";
import { TopBar } from "@/components/cyber/top-bar";
import { useCyberStore } from "@/store/cyberStore";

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
  const total = useCyberStore((s) => s.totalToday);
  const rate = useCyberStore((s) => s.attacksPerSecond);
  const countries = new Set(events.flatMap((e) => [e.source.code, e.target.code])).size;
  const critical = events.filter((e) => e.severity === "Critical").length;
  const metrics = [
    { label: "Events today", value: total.toLocaleString(), icon: Layers3 },
    { label: "Events / second", value: rate.toFixed(1), icon: Activity },
    { label: "Recent countries", value: countries, icon: Globe2 },
    { label: "Recent critical", value: critical, icon: Crosshair },
  ];

  return (
    <div id="dashboard" className="console-shell">
      <TopBar />
      <main className="console-body">
        <div className="console-title">
          <h1>Threat <em>monitor</em></h1>
          <p>Global attack telemetry</p>
        </div>
        <div className="metric-grid">
          {metrics.map(({ label, value, icon: Icon }) => (
            <div key={label} className="metric"><Icon size={18} /><span>{label}</span><strong>{value}</strong></div>
          ))}
        </div>
        <details className="console-controls">
          <summary><SlidersHorizontal size={16} /> Stream controls &amp; filters</summary>
          <ControlsBar />
        </details>
        <div className="monitor-grid">
          <section id="map" className="monitor-panel">
            <h2><Globe2 size={18} />Live cyber attack map</h2>
            <div className="map-surface"><MapStage /></div>
          </section>
          <section id="feed" className="monitor-panel"><LiveFeed /></section>
        </div>
        <BottomTicker />
        <div className="brief-grid"><AttackBrief /><IncidentNews /></div>
        <ActivityTimeline />
        <section id="analytics"><h2>Threat analytics</h2><StatsHud /></section>
      </main>
      <CountryDetailsDrawer />
    </div>
  );
};
