import { ATTACK_TYPES, SEVERITIES } from "@/lib/constants";
import type { AttackEvent, AttackType, Severity } from "@/lib/dataSource";
import type { AttackFilters } from "@/store/cyberStore";

export const filterEvents = (events: AttackEvent[], filters: AttackFilters): AttackEvent[] =>
  events.filter((event) => {
    const typeAllowed = filters.types.includes(event.type);
    const severityAllowed = filters.severities.includes(event.severity);
    const countryAllowed =
      !filters.country ||
      event.source.code === filters.country ||
      event.target.code === filters.country ||
      event.source.country === filters.country ||
      event.target.country === filters.country;

    return typeAllowed && severityAllowed && countryAllowed;
  });

const topMap = (events: AttackEvent[], key: "source" | "target") => {
  const map = new Map<string, number>();

  for (const event of events) {
    const code = event[key].code;
    map.set(code, (map.get(code) ?? 0) + 1);
  }

  return [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([country, count]) => ({ country, count }));
};

export const topAttackSources = (events: AttackEvent[]) => topMap(events, "source");
export const topAttackTargets = (events: AttackEvent[]) => topMap(events, "target");

export const typeDistribution = (events: AttackEvent[]) => {
  const counts = Object.fromEntries(ATTACK_TYPES.map((type) => [type, 0])) as Record<AttackType, number>;

  for (const event of events) {
    counts[event.type] += 1;
  }

  return ATTACK_TYPES.map((type) => ({ name: type, value: counts[type] }));
};

export const severityBreakdown = (events: AttackEvent[]) => {
  const counts = Object.fromEntries(SEVERITIES.map((severity) => [severity, 0])) as Record<Severity, number>;

  for (const event of events) {
    counts[event.severity] += 1;
  }

  return SEVERITIES.map((severity) => ({ name: severity, value: counts[severity] }));
};

export function canonicalCountry(name: string) {
  return name === "United States of America" ? "United States" : name;
}

function rankedCounts(values: string[]) {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts].sort(([a, x], [b, y]) => y - x || a.localeCompare(b));
}

export const countryDetails = (events: AttackEvent[], country: string) => {
  const code = canonicalCountry(country);
  const inbound = events.filter((event) => event.target.code === code || event.target.country === code);
  const outbound = events.filter((event) => event.source.code === code || event.source.country === code);

  const sparkline = Array.from({ length: 12 }, (_, slot) => {
    const windowMs = 12 * 60 * 1000;
    const now = Date.now();
    const sliceStart = now - windowMs + (slot * windowMs) / 12;
    const sliceEnd = now - windowMs + ((slot + 1) * windowMs) / 12;

    const value = events.filter((event) => {
      const ts = new Date(event.timestamp).getTime();
      return (
        ts >= sliceStart &&
        ts < sliceEnd &&
        (event.source.code === code ||
          event.target.code === code ||
          event.source.country === code ||
          event.target.country === code)
      );
    }).length;

    return { slot, value };
  });

  const times = outbound.map((e) => Date.parse(e.timestamp)).filter(Number.isFinite).sort((a, b) => a - b);
  const gaps = times.slice(1).map((time, i) => time - times[i]).sort((a, b) => a - b);
  const middle = Math.floor(gaps.length / 2);
  const medianGap = gaps.length >= 4 ? (gaps[middle] + gaps[Math.floor((gaps.length - 1) / 2)]) / 2 : null;
  return {
    cities: rankedCounts(outbound.map((e) => e.source.city ?? "City unreported")),
    targets: rankedCounts(outbound.map((e) => e.target.country)),
    types: rankedCounts(outbound.map((e) => e.type)),
    objectives: rankedCounts(outbound.map((e) => e.scenarioObjective ?? "No motive recorded")),
    nextAt: medianGap === null ? null : times[times.length - 1] + medianGap,
    medianGap,
    samples: gaps.length,
    inbound: inbound.length,
    outbound: outbound.length,
    total: inbound.length + outbound.length,
    sparkline,
  };
};
