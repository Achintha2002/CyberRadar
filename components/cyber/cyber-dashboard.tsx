"use client";

import { useEffect, useRef } from "react";
import { useAttackStream } from "@/hooks/useAttackStream";
import { BottomTicker } from "@/components/cyber/bottom-ticker";
import { CountryDetailsDrawer } from "@/components/cyber/country-details-drawer";
import { LiveFeed } from "@/components/cyber/live-feed";
import { MapStage } from "@/components/cyber/map-stage";
import { MobileSheet } from "@/components/cyber/mobile-sheet";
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

  return (
    <section
      id="dashboard"
      className="relative isolate min-h-screen px-3 pb-8 pt-2 sm:px-6 lg:px-8"
    >
      {/* Ambient Radial Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_12%_25%,rgba(0,240,255,0.13),transparent_38%),radial-gradient(circle_at_88%_30%,rgba(255,46,154,0.11),transparent_36%),radial-gradient(circle_at_50%_90%,rgba(16,185,129,0.06),transparent_42%)]"
      />

      <div className="mx-auto max-w-[1680px]">
        <TopBar />

        {/* Simulation Notice & Mobile Drawer Trigger */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-amber-400/20 bg-amber-500/[0.07] px-3.5 py-1.5 text-xs text-amber-200/90 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-400" />
            </span>
            <span className="font-mono tracking-wide">
              SIMULATION TELEMETRY · Educational &amp; SOC monitoring demo feed
            </span>
          </div>

          <div className="ml-auto xl:hidden">
            <MobileSheet />
          </div>
        </div>

        {/* Main 3-Column Tactical Bento Grid */}
        <div className="grid items-start gap-5 xl:grid-cols-[330px_minmax(0,1fr)_370px]">
          <aside className="hidden xl:sticky xl:top-4 xl:block">
            <StatsHud />
          </aside>

          <main className="cyber-glass group relative overflow-hidden rounded-3xl p-1.5 sm:p-2">
            {/* Subtle Top Cyan Edge Accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent"
            />

            {/* Tactical Corner Reticles */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-3.5 z-20 h-3.5 w-3.5 rounded-tl-md border-l-2 border-t-2 border-cyan-400/50"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-3.5 top-3.5 z-20 h-3.5 w-3.5 rounded-tr-md border-r-2 border-t-2 border-cyan-400/50"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3.5 left-3.5 z-20 h-3.5 w-3.5 rounded-bl-md border-b-2 border-l-2 border-cyan-400/50"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3.5 right-3.5 z-20 h-3.5 w-3.5 rounded-br-md border-b-2 border-r-2 border-cyan-400/50"
            />

            <div className="relative h-[44rem] overflow-hidden rounded-[1.25rem] border border-white/[0.07] bg-[#03060d]/90 shadow-inner md:h-[54rem]">
              <MapStage />
            </div>
          </main>

          <aside className="hidden xl:sticky xl:top-4 xl:block">
            <LiveFeed />
          </aside>
        </div>

        {/* Bottom Live Ticker Strip */}
        <div className="cyber-glass mt-5 overflow-hidden rounded-2xl">
          <BottomTicker />
        </div>
      </div>

      <CountryDetailsDrawer />
    </section>
  );
};