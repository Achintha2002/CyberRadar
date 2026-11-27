"use client";

import { motion } from "framer-motion";
import { Shield, Zap, Radar, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlassPanel } from "@/components/cyber/glass-panel";

const floatingStats = [
  { icon: Zap, label: "Live Throughput", value: "~4.8K/min" },
  { icon: Radar, label: "Coverage", value: "200+ Regions" },
  { icon: Activity, label: "Anomaly Score", value: "92 / 100" },
];

export const LandingHero = () => {
  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-24">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(0,240,255,0.12),transparent_30%),radial-gradient(circle_at_80%_10%,rgba(255,46,154,0.14),transparent_30%),radial-gradient(circle_at_50%_80%,rgba(139,92,246,0.16),transparent_30%)]" />
      <div className="relative mx-auto grid w-full max-w-7xl gap-10 lg:grid-cols-[1.2fr_1fr]">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="space-y-8"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-400/10 px-4 py-1 text-xs uppercase tracking-[0.3em] text-cyan-200">
            <Shield className="h-3.5 w-3.5" />
            Security Operations Visualization
          </div>
          <h1 className="text-balance text-4xl font-black leading-tight text-white sm:text-5xl lg:text-7xl">
            Live Cyber Attack Map
            <span className="block bg-gradient-to-r from-cyan-300 via-blue-400 to-fuchsia-400 bg-clip-text text-transparent">
              Command Center
            </span>
          </h1>
          <p className="max-w-2xl text-base text-slate-300 sm:text-lg">
            Monitor global threat telemetry in real-time with animated attack routes, SOC-grade filtering, and instant hotspot analysis.
          </p>
          <Button
            size="lg"
            className="h-12 rounded-full border border-cyan-300/40 bg-cyan-400/20 px-8 text-cyan-100 shadow-[0_0_25px_rgba(0,240,255,0.35)] hover:bg-cyan-400/30"
            onClick={() => document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth" })}
          >
            Enter Live Dashboard
          </Button>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="grid gap-4"
        >
          {floatingStats.map(({ icon: Icon, label, value }, idx) => (
            <GlassPanel key={label} className="p-5" >
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="flex items-center justify-between"
              >
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{label}</p>
                  <p className="mt-2 text-2xl font-bold text-white">{value}</p>
                </div>
                <span className="rounded-lg border border-cyan-300/20 bg-cyan-400/10 p-3 text-cyan-200">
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
