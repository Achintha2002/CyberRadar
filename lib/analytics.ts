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

export const countryDetails = (events: AttackEvent[], code: string) => {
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

  return {
    inbound: inbound.length,
    outbound: outbound.length,
    total: inbound.length + outbound.length,
    sparkline,
  };
};
