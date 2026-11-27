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
    <section id="dashboard" className="relative min-h-screen px-4 pb-6 sm:px-6 lg:px-8">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_10%_35%,rgba(0,240,255,0.12),transparent_35%),radial-gradient(circle_at_85%_50%,rgba(139,92,246,0.12),transparent_35%)]" />
      <TopBar />
      <p className="mb-3 text-center text-xs text-amber-200/90">
        Visualization and events are simulated by default for educational and demonstration purposes.
      </p>
      <div className="mb-3 flex justify-end xl:hidden">
        <MobileSheet />
      </div>

      <div className="grid gap-4 xl:grid-cols-[320px_1fr_360px]">
        <aside className="hidden xl:block">
          <StatsHud />
        </aside>

        <main className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-2 backdrop-blur-xl">
          <div className="h-[46rem] md:h-[54rem]">
            <MapStage />
          </div>
        </main>

        <aside className="hidden xl:block">
          <LiveFeed />
        </aside>
      </div>

      <div className="mt-4 rounded-xl border border-white/10 bg-black/20">
        <BottomTicker />
      </div>

      <CountryDetailsDrawer />
    </section>
  );
};
