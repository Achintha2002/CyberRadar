"use client";

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { StatsHud } from "@/components/cyber/stats-hud";
import { LiveFeed } from "@/components/cyber/live-feed";

export const MobileSheet = () => {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button className="xl:hidden" variant="outline">Open Panels</Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="h-[88vh] overflow-y-auto border-white/15 bg-[#05070f]/95 p-3">
        <SheetHeader>
          <SheetTitle className="text-slate-100">Live Panels</SheetTitle>
        </SheetHeader>
        <div className="mt-4 grid gap-4">
          <StatsHud />
          <LiveFeed />
        </div>
      </SheetContent>
    </Sheet>
  );
}
