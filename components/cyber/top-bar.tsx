"use client";

import { Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ControlsBar } from "@/components/cyber/controls-bar";
import { LiveBadge } from "@/components/cyber/live-badge";
import { useCyberStore } from "@/store/cyberStore";

export const TopBar = () => {
  const sourceMeta = useCyberStore((state) => state.sourceMeta);

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <span className="rounded-lg border border-cyan-300/30 bg-cyan-400/10 p-2 text-cyan-200">
          <Shield className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-bold text-white">CyberRadar</p>
          <p className="text-xs text-slate-400">Live Cyber Attack Map</p>
        </div>
        <LiveBadge />
        {sourceMeta.simulated && (
          <Badge className="border-amber-400/30 bg-amber-500/10 text-amber-200">Simulated data</Badge>
        )}
      </div>

      <ControlsBar />
    </div>
  );
};
