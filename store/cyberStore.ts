"use client";

import { create } from "zustand";
import { ATTACK_TYPES, SEVERITIES } from "@/lib/constants";
import type { AttackEvent, AttackType, Severity } from "@/lib/dataSource";

type ViewMode = "globe" | "flat";

type ArcDatum = {
  id: string;
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  type: AttackType;
  severity: Severity;
  timestamp: string;
};

type ImpactDatum = {
  id: string;
  lat: number;
  lng: number;
  type: AttackType;
  at: number;
};

type SourceMeta = {
  source: string;
  simulated: boolean;
};

type AttackFilters = {
  types: AttackType[];
  severities: Severity[];
  country: string | null;
};

type EventRateSample = {
  at: number;
};

type CyberState = {
  events: AttackEvent[];
  arcs: ArcDatum[];
  impacts: ImpactDatum[];
  latestTicker: AttackEvent[];
  selectedCountry: string | null;
  highlightedEventId: string | null;
  paused: boolean;
  speed: number;
  viewMode: ViewMode;
  soundEnabled: boolean;
  isFullscreen: boolean;
  filters: AttackFilters;
  sourceMeta: SourceMeta;
  totalToday: number;
  attacksPerSecond: number;
  rateSamples: EventRateSample[];
  ingestEvent: (event: AttackEvent) => void;
  hydrateHistory: (events: AttackEvent[], totalToday?: number) => void;
  setSelectedCountry: (country: string | null) => void;
  setHighlightedEvent: (eventId: string | null) => void;
  setPaused: (paused: boolean) => void;
  setSpeed: (speed: number) => void;
  setViewMode: (mode: ViewMode) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setFullscreen: (enabled: boolean) => void;
  setFilterTypes: (types: AttackType[]) => void;
  setFilterSeverities: (severities: Severity[]) => void;
  setFilterCountry: (country: string | null) => void;
  resetFilters: () => void;
  setSourceMeta: (meta: SourceMeta) => void;
};

const MAX_EVENTS = 300;
const MAX_ARCS = 60;
const MAX_IMPACTS = 120;
const MAX_TICKER = 24;

const nowIsoDay = () => new Date().toISOString().slice(0, 10);

const isToday = (timestamp: string) => timestamp.startsWith(nowIsoDay());

export const useCyberStore = create<CyberState>((set) => ({
  events: [],
  arcs: [],
  impacts: [],
  latestTicker: [],
  selectedCountry: null,
  highlightedEventId: null,
  paused: false,
  speed: 1,
  viewMode: "globe",
  soundEnabled: false,
  isFullscreen: false,
  filters: {
    types: [...ATTACK_TYPES],
    severities: [...SEVERITIES],
    country: null,
  },
  sourceMeta: {
    source: "simulator",
    simulated: true,
  },
  totalToday: 0,
  attacksPerSecond: 0,
  rateSamples: [],
  hydrateHistory: (events, totalToday) =>
    set((state) => {
      const normalized = [...events].slice(0, MAX_EVENTS);

      return {
        events: normalized,
        arcs: normalized
          .slice(0, MAX_ARCS)
          .map((event) => ({
            id: event.id,
            startLat: event.source.lat,
            startLng: event.source.lng,
            endLat: event.target.lat,
            endLng: event.target.lng,
            type: event.type,
            severity: event.severity,
            timestamp: event.timestamp,
          })),
        impacts: normalized
          .slice(0, MAX_IMPACTS)
          .map((event) => ({
            id: event.id,
            lat: event.target.lat,
            lng: event.target.lng,
            type: event.type,
            at: Date.now(),
          })),
        latestTicker: normalized.slice(0, MAX_TICKER),
        totalToday: totalToday ?? state.totalToday,
      };
    }),
  ingestEvent: (event) =>
    set((state) => {
      const sampleNow = Date.now();
      const nextSamples = [...state.rateSamples, { at: sampleNow }].filter((sample) => sample.at > sampleNow - 5000);
      const aps = Number((nextSamples.length / 5).toFixed(1));

      const nextEvents = [event, ...state.events].slice(0, MAX_EVENTS);
      const nextArcs = [
        {
          id: event.id,
          startLat: event.source.lat,
          startLng: event.source.lng,
          endLat: event.target.lat,
          endLng: event.target.lng,
          type: event.type,
          severity: event.severity,
          timestamp: event.timestamp,
        },
        ...state.arcs,
      ].slice(0, MAX_ARCS);

      const nextImpacts = [
        {
          id: event.id,
          lat: event.target.lat,
          lng: event.target.lng,
          type: event.type,
          at: sampleNow,
        },
        ...state.impacts,
      ].slice(0, MAX_IMPACTS);

      return {
        events: nextEvents,
        arcs: nextArcs,
        impacts: nextImpacts,
        latestTicker: [event, ...state.latestTicker].slice(0, MAX_TICKER),
        rateSamples: nextSamples,
        attacksPerSecond: aps,
        totalToday: state.totalToday + (isToday(event.timestamp) ? 1 : 0),
      };
    }),
  setSelectedCountry: (country) => set({ selectedCountry: country }),
  setHighlightedEvent: (eventId) => set({ highlightedEventId: eventId }),
  setPaused: (paused) => set({ paused }),
  setSpeed: (speed) => set({ speed }),
  setViewMode: (viewMode) => set({ viewMode }),
  setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
  setFullscreen: (isFullscreen) => set({ isFullscreen }),
  setFilterTypes: (types) => set((state) => ({ filters: { ...state.filters, types } })),
  setFilterSeverities: (severities) => set((state) => ({ filters: { ...state.filters, severities } })),
  setFilterCountry: (country) => set((state) => ({ filters: { ...state.filters, country } })),
  resetFilters: () =>
    set((state) => ({
      filters: {
        ...state.filters,
        types: [...ATTACK_TYPES],
        severities: [...SEVERITIES],
        country: null,
      },
    })),
  setSourceMeta: (sourceMeta) => set({ sourceMeta }),
}));

export type { ArcDatum, ImpactDatum, ViewMode, AttackFilters };
