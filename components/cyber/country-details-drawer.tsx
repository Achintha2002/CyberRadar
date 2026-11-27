"use client";

import { useMemo } from "react";
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { GlassPanel } from "@/components/cyber/glass-panel";
import { useCyberStore } from "@/store/cyberStore";
import { countryDetails, filterEvents } from "@/lib/analytics";
import { Line, LineChart, ResponsiveContainer, Tooltip } from "recharts";

export const CountryDetailsDrawer = () => {
  const selectedCountry = useCyberStore((state) => state.selectedCountry);
  const setSelectedCountry = useCyberStore((state) => state.setSelectedCountry);
  const events = useCyberStore((state) => state.events);
  const filters = useCyberStore((state) => state.filters);

  const filtered = useMemo(() => filterEvents(events, filters), [events, filters]);
  const details = useMemo(() => {
    if (!selectedCountry) {
      return null;
    }
    return countryDetails(filtered, selectedCountry);
  }, [filtered, selectedCountry]);

  return (
    <Drawer open={Boolean(selectedCountry)} onOpenChange={(open) => !open && setSelectedCountry(null)}>
      <DrawerContent className="border-white/15 bg-[#05070f]/95 text-slate-100">
        <DrawerHeader>
          <DrawerTitle>{selectedCountry ?? "Country details"}</DrawerTitle>
          <DrawerDescription className="text-slate-400">Inbound/outbound activity over the last 12 windows.</DrawerDescription>
        </DrawerHeader>

        <div className="px-4 pb-8">
          {details ? (
            <div className="grid gap-4 md:grid-cols-3">
              <GlassPanel className="p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Inbound</p>
                <p className="mt-2 text-3xl font-semibold text-cyan-300">{details.inbound}</p>
              </GlassPanel>
              <GlassPanel className="p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Outbound</p>
                <p className="mt-2 text-3xl font-semibold text-fuchsia-300">{details.outbound}</p>
              </GlassPanel>
              <GlassPanel className="p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Total</p>
                <p className="mt-2 text-3xl font-semibold text-white">{details.total}</p>
              </GlassPanel>

              <GlassPanel className="p-4 md:col-span-3">
                <p className="mb-2 text-xs uppercase tracking-[0.2em] text-slate-400">Activity Sparkline</p>
                <div className="h-28">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={details.sparkline}>
                      <Tooltip />
                      <Line type="monotone" dataKey="value" stroke="#00f0ff" dot={false} strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </GlassPanel>
            </div>
          ) : null}
        </div>
      </DrawerContent>
    </Drawer>
  );
};
