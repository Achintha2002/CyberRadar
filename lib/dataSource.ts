import { ATTACK_TYPES, COUNTRY_SEEDS, PORTS, PROTOCOLS, SEVERITIES } from "@/lib/constants";

export type AttackType = (typeof ATTACK_TYPES)[number];
export type Severity = (typeof SEVERITIES)[number];

export type AttackEndpoint = {
  country: string;
  code: string;
  lat: number;
  lng: number;
};

export type AttackEvent = {
  id: string;
  timestamp: string;
  type: AttackType;
  severity: Severity;
  source: AttackEndpoint;
  target: AttackEndpoint;
  port: number;
  protocol: string;
};

type AdapterName = "simulator" | "abusech" | "abuseipdb" | "greynoise" | "cloudflare";

export interface AttackDataSource {
  readonly name: AdapterName;
  readonly simulated: boolean;
  nextEvent(): AttackEvent;
  nextDelayMs(multiplier?: number): number;
}

type Weighted<T> = {
  value: T;
  weight: number;
};

const ATTACK_TYPE_WEIGHTS: Array<Weighted<AttackType>> = [
  { value: "DDoS", weight: 20 },
  { value: "Port Scan", weight: 18 },
  { value: "Brute Force", weight: 15 },
  { value: "Malware", weight: 14 },
  { value: "Phishing", weight: 12 },
  { value: "SQL Injection", weight: 10 },
  { value: "Ransomware", weight: 7 },
  { value: "Zero-Day", weight: 4 },
];

const SEVERITY_BY_TYPE: Record<AttackType, Array<Weighted<Severity>>> = {
  DDoS: [
    { value: "Medium", weight: 40 },
    { value: "High", weight: 40 },
    { value: "Critical", weight: 20 },
  ],
  Malware: [
    { value: "Low", weight: 8 },
    { value: "Medium", weight: 44 },
    { value: "High", weight: 36 },
    { value: "Critical", weight: 12 },
  ],
  Phishing: [
    { value: "Low", weight: 30 },
    { value: "Medium", weight: 45 },
    { value: "High", weight: 20 },
    { value: "Critical", weight: 5 },
  ],
  Ransomware: [
    { value: "Medium", weight: 18 },
    { value: "High", weight: 42 },
    { value: "Critical", weight: 40 },
  ],
  "Brute Force": [
    { value: "Low", weight: 18 },
    { value: "Medium", weight: 52 },
    { value: "High", weight: 24 },
    { value: "Critical", weight: 6 },
  ],
  "SQL Injection": [
    { value: "Low", weight: 12 },
    { value: "Medium", weight: 40 },
    { value: "High", weight: 35 },
    { value: "Critical", weight: 13 },
  ],
  "Port Scan": [
    { value: "Low", weight: 42 },
    { value: "Medium", weight: 40 },
    { value: "High", weight: 15 },
    { value: "Critical", weight: 3 },
  ],
  "Zero-Day": [
    { value: "High", weight: 25 },
    { value: "Critical", weight: 75 },
  ],
};

const pickWeighted = <T>(list: Array<Weighted<T>>): T => {
  const total = list.reduce((sum, item) => sum + item.weight, 0);
  let threshold = Math.random() * total;

  for (const item of list) {
    threshold -= item.weight;
    if (threshold <= 0) {
      return item.value;
    }
  }

  return list[list.length - 1].value;
};

const jitter = (value: number, amount = 0.8) => value + (Math.random() * 2 - 1) * amount;

const randomFrom = <T>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)];

class SimulatedAttackDataSource implements AttackDataSource {
  readonly name = "simulator" as const;
  readonly simulated = true;
  private burstRemaining = 0;

  nextDelayMs(multiplier = 1): number {
    if (this.burstRemaining > 0) {
      this.burstRemaining -= 1;
      return Math.max(40, 100 / multiplier);
    }

    if (Math.random() > 0.88) {
      this.burstRemaining = Math.floor(Math.random() * 8) + 4;
      return Math.max(45, 80 / multiplier);
    }

    const base = 220 + Math.random() * 380;
    return Math.max(65, base / Math.max(multiplier, 0.25));
  }

  nextEvent(): AttackEvent {
    const sourceSeed = pickWeighted(COUNTRY_SEEDS.map((country) => ({ value: country, weight: country.sourceWeight })));

    let targetSeed = pickWeighted(COUNTRY_SEEDS.map((country) => ({ value: country, weight: country.targetWeight })));
    while (targetSeed.code === sourceSeed.code) {
      targetSeed = pickWeighted(COUNTRY_SEEDS.map((country) => ({ value: country, weight: country.targetWeight })));
    }

    const type = pickWeighted(ATTACK_TYPE_WEIGHTS);
    const severity = pickWeighted(SEVERITY_BY_TYPE[type]);

    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
      timestamp: new Date().toISOString(),
      type,
      severity,
      source: {
        country: sourceSeed.country,
        code: sourceSeed.code,
        lat: jitter(sourceSeed.lat),
        lng: jitter(sourceSeed.lng),
      },
      target: {
        country: targetSeed.country,
        code: targetSeed.code,
        lat: jitter(targetSeed.lat),
        lng: jitter(targetSeed.lng),
      },
      port: randomFrom(PORTS),
      protocol: randomFrom(PROTOCOLS),
    };
  }
}

class StubRealFeedDataSource implements AttackDataSource {
  readonly simulated = false;

  constructor(public readonly name: Exclude<AdapterName, "simulator">) {}

  nextDelayMs(multiplier = 1): number {
    return Math.max(140, 400 / Math.max(multiplier, 0.25));
  }

  nextEvent(): AttackEvent {
    throw new Error(`Adapter '${this.name}' is configured but not implemented yet. Falling back to simulator is recommended.`);
  }
}

export const createDataSource = (): AttackDataSource => {
  const configured = (process.env.ATTACK_DATA_SOURCE ?? "simulator").toLowerCase();
  switch (configured) {
    case "abusech":
      return new StubRealFeedDataSource("abusech");
    case "abuseipdb":
      return new StubRealFeedDataSource("abuseipdb");
    case "greynoise":
      return new StubRealFeedDataSource("greynoise");
    case "cloudflare":
      return new StubRealFeedDataSource("cloudflare");
    default:
      return new SimulatedAttackDataSource();
  }
};
