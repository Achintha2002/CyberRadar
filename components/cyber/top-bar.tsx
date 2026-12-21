"use client";

import { Radar, Radio } from "lucide-react";
import { useCyberStore } from "@/store/cyberStore";

export const TopBar = () => {
  const simulated = useCyberStore((s) => s.sourceMeta.simulated);
  return (
    <header className="console-header">
      <a href="#dashboard" className="brand" aria-label="CyberRadar home"><Radar aria-hidden="true" /><span>Cyber<strong>Radar</strong></span></a>
      <nav aria-label="Dashboard sections"><a href="#map">Threat map</a><a href="#feed">Event feed</a><a href="#brief">Overview</a><a href="#news">News</a><a href="#analytics">Analytics</a></nav>
      <span className="source-label" role="status"><Radio size={15} aria-hidden="true" />{simulated ? "Simulated data" : "Telemetry stream"}</span>
    </header>
  );
};
