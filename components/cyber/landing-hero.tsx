"use client";

import { motion } from "framer-motion";
import { Shield, Zap, Radar, Activity, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlassPanel } from "@/components/cyber/glass-panel";

const floatingStats = [
  {
    icon: Zap,
    label: "Live Throughput",
    value: "~4.8K/min",
    meta: "STREAM ACTIVE",
    accent: "text-cyan-300 border-cyan-400/25 bg-cyan-400/10",
    glowClass: "cyber-glass-interactive ring-1 ring-cyan-400/25",
  },
  {
    icon: Radar,
    label: "Coverage",
    value: "200+ Regions",
    meta: "GLOBAL SENSORS",
    accent: "text-emerald-300 border-emerald-400/25 bg-emerald-400/10",
    glowClass: "cyber-glass-interactive",
  },
  {
    icon: Activity,
    label: "Anomaly Score",
    value: "92 / 100",
    meta: "ELEVATED WATCH",
    accent: "text-fuchsia-300 border-fuchsia-400/25 bg-fuchsia-400/10",
    glowClass: "cyber-glass-interactive",
  },
];

export const LandingHero = () => {
  return (
    <section className="relative isolate flex min-h-screen items-center justify-center overflow-hidden px-4 py-24 sm:px-6 lg:px-8">
      {/* Ambient Radial & Atmospheric Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_18%_22%,rgba(0,240,255,0.14),transparent_36%),radial-gradient(circle_at_84%_16%,rgba(255,46,154,0.14),transparent_36%),radial-gradient(circle_at_52%_84%,rgba(139,92,246,0.16),transparent_42%)]"
      />

      {/* Subtle Orbital Ring Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-400/[0.07] sm:h-[760px] sm:w-[760px]"
      />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-[1.22fr_0.95fr]">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-8"
        >
          <div className="inline-flex items-center gap-2.5 rounded-full border border-cyan-300/25 bg-cyan-400/[0.08] px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.26em] text-cyan-200 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-300" />
            </span>
            <Shield className="h-3.5 w-3.5 text-cyan-300" />
            Security Operations Visualization
          </div>

          <h1 className="text-balance text-4xl font-bold leading-[1.06] tracking-tight text-white sm:text-6xl lg:text-7xl">
            Live Cyber Attack Map
            <span className="mt-2 block bg-gradient-to-r from-cyan-300 via-sky-400 to-fuchsia-400 bg-clip-text pb-1 text-transparent">
              Command Center
            </span>
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-slate-300/90 sm:text-lg">
            Monitor global threat telemetry in real-time with animated attack
            routes, SOC-grade filtering, and instant hotspot analysis.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Button
              size="lg"
              className="group h-12 rounded-full border border-cyan-300/45 bg-gradient-to-r from-cyan-400/25 via-cyan-300/20 to-sky-400/25 px-8 text-sm font-semibold tracking-wide text-cyan-100 shadow-[0_0_30px_rgba(0,240,255,0.28)] transition-all duration-300 hover:scale-[1.02] hover:border-cyan-200/70 hover:bg-cyan-400/30 hover:shadow-[0_0_40px_rgba(0,240,255,0.45)]"
              onClick={() =>
                document
                  .getElementById("dashboard")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Enter Live Dashboard
              <ArrowUpRight className="ml-1.5 h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Button>

            <span className="font-mono text-xs text-slate-400">
              REAL-TIME ARCS · SOC TELEMETRY HUD
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 28 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="grid gap-4"
        >
          {floatingStats.map(({ icon: Icon, label, value, meta, accent, glowClass }, idx) => (
            <GlassPanel key={label} className={`p-5 ${glowClass}`}>
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.09 }}
                className="flex items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-400">
                      {label}
                    </p>
                    <span className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                      {meta}
                    </span>
                  </div>
                  <p className="tabular-nums-hud text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    {value}
                  </p>
                </div>

                <span
                  className={`rounded-xl border p-3.5 shadow-inner ${accent}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
              </motion.div>
            </GlassPanel>
          ))}
        </motion.div>
      </div>
    </section>
  );
};