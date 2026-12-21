"use client";

import { Pause, Play, Volume2, VolumeX, Maximize, RotateCw, Map, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ATTACK_TYPES, COUNTRY_SEEDS, SEVERITIES } from "@/lib/constants";
import { useCyberStore } from "@/store/cyberStore";

export const ControlsBar = () => {
  const paused = useCyberStore((state) => state.paused);
  const speed = useCyberStore((state) => state.speed);
  const soundEnabled = useCyberStore((state) => state.soundEnabled);
  const viewMode = useCyberStore((state) => state.viewMode);
  const filters = useCyberStore((state) => state.filters);
  const setPaused = useCyberStore((state) => state.setPaused);
  const setSpeed = useCyberStore((state) => state.setSpeed);
  const setSoundEnabled = useCyberStore((state) => state.setSoundEnabled);
  const setViewMode = useCyberStore((state) => state.setViewMode);
  const setFilterTypes = useCyberStore((state) => state.setFilterTypes);
  const setFilterSeverities = useCyberStore((state) => state.setFilterSeverities);
  const setFilterCountry = useCyberStore((state) => state.setFilterCountry);
  const resetFilters = useCyberStore((state) => state.resetFilters);
  const activeFilters = Number(filters.types.length !== ATTACK_TYPES.length)
    + Number(filters.severities.length !== SEVERITIES.length)
    + Number(filters.country !== null);

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
      return;
    }

    await document.exitFullscreen();
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        className="border-white/20 bg-white/5 text-slate-200 hover:bg-white/10"
        onClick={() => setPaused(!paused)}
        aria-pressed={paused}
      >
        {paused ? <Play className="mr-1 h-3.5 w-3.5" /> : <Pause className="mr-1 h-3.5 w-3.5" />}
        {paused ? "Resume" : "Pause"}
      </Button>

      <Button
        variant={viewMode === "globe" ? "default" : "outline"}
        size="sm"
        className="border-white/20"
        onClick={() => setViewMode("globe")}
        aria-pressed={viewMode === "globe"}
      >
        <Globe className="mr-1 h-3.5 w-3.5" />3D globe
      </Button>
      <Button
        variant={viewMode === "flat" ? "default" : "outline"}
        size="sm"
        className="border-white/20"
        onClick={() => setViewMode("flat")}
        aria-pressed={viewMode === "flat"}
      >
        <Map className="mr-1 h-3.5 w-3.5" />2D map
      </Button>

      <div className="flex w-36 items-center gap-2 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-xs text-slate-300">
        <span>Speed</span>
        <Slider
          id="playback-speed"
          aria-label="Playback speed"
          value={[speed]}
          min={0.5}
          max={2.5}
          step={0.1}
          onValueChange={(value) => {
            const next = Array.isArray(value) ? value[0] : value;
            if (typeof next === "number") {
              setSpeed(next);
            }
          }}
        />
        <output className="tabular-nums-hud" aria-live="polite">{speed.toFixed(1)}×</output>
      </div>

      <Select
        value={filters.types.length === ATTACK_TYPES.length ? "all" : filters.types[0]}
        onValueChange={(value) => setFilterTypes(value === "all" ? [...ATTACK_TYPES] : [value as (typeof ATTACK_TYPES)[number]])}
      >
        <SelectTrigger aria-label="Filter by attack type" className="h-8 w-[150px] border-white/20 bg-white/5 text-xs text-slate-200">
          <SelectValue placeholder="Type" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Types</SelectItem>
          {ATTACK_TYPES.map((type) => (
            <SelectItem key={type} value={type}>{type}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={filters.severities.length === SEVERITIES.length ? "all" : filters.severities[0]}
        onValueChange={(value) => setFilterSeverities(value === "all" ? [...SEVERITIES] : [value as (typeof SEVERITIES)[number]])}
      >
        <SelectTrigger aria-label="Filter by severity" className="h-8 w-[140px] border-white/20 bg-white/5 text-xs text-slate-200">
          <SelectValue placeholder="Severity" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Severity</SelectItem>
          {SEVERITIES.map((severity) => (
            <SelectItem key={severity} value={severity}>{severity}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={filters.country ?? "all"} onValueChange={(value) => setFilterCountry(value === "all" ? null : value)}>
        <SelectTrigger aria-label="Filter by country" className="h-8 w-[130px] border-white/20 bg-white/5 text-xs text-slate-200">
          <SelectValue placeholder="Country" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Countries</SelectItem>
          {COUNTRY_SEEDS.map((country) => (
            <SelectItem key={country.code} value={country.code}>{country.code}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button variant="ghost" size="sm" className="h-8 gap-1 text-slate-300" onClick={resetFilters} aria-label={`Clear filters (${activeFilters} active)`}>
        <RotateCw className="h-4 w-4" />Clear filters
      </Button>

      <div className="flex items-center gap-2 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-xs text-slate-300">
        {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        <span>Sound</span>
        <Switch checked={soundEnabled} onCheckedChange={setSoundEnabled} aria-label="Toggle sound effects" />
      </div>

      <Button variant="outline" size="icon" className="h-8 w-8 border-white/20 bg-white/5" onClick={toggleFullscreen} aria-label="Toggle fullscreen" title="Toggle fullscreen">
        <Maximize className="h-4 w-4" />
      </Button>
    </div>
  );
};
