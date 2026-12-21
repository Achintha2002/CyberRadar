import { ATTACK_TYPES, COUNTRY_SEEDS, PORTS, PROTOCOLS, SEVERITIES } from "@/lib/constants";

export type AttackType = (typeof ATTACK_TYPES)[number];
export type Severity = (typeof SEVERITIES)[number];

export type AttackEndpoint = {
  city?: string;
  country: string;
  code: string;
  lat: number;
  lng: number;
};

export type AttackEvent = {
  scenarioObjective?: string;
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
  nextEvent(): Promise<AttackEvent> | AttackEvent;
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

const randomCountry = (mode: "source" | "target") => {
  return pickWeighted(
    COUNTRY_SEEDS.map((country) => ({
      value: country,
      weight: mode === "source" ? country.sourceWeight : country.targetWeight,
    })),
  );
};

const byCountryCode = (code?: string) => {
  if (!code) {
    return null;
  }
  return COUNTRY_SEEDS.find((country) => country.code.toUpperCase() === code.toUpperCase()) ?? null;
};

const scenarioObjectives: Record<AttackType, string> = {
  DDoS: "Service disruption",
  Malware: "Unauthorized execution",
  Phishing: "Credential theft",
  Ransomware: "Financial extortion",
  "Brute Force": "Unauthorized account access",
  "SQL Injection": "Unauthorized data access",
  "Port Scan": "Service discovery",
  "Zero-Day": "Unauthorized system access",
};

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
    const sourceSeed = randomCountry("source");

    let targetSeed = randomCountry("target");
    while (targetSeed.code === sourceSeed.code) {
      targetSeed = randomCountry("target");
    }

    const type = pickWeighted(ATTACK_TYPE_WEIGHTS);
    const severity = pickWeighted(SEVERITY_BY_TYPE[type]);

    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
      timestamp: new Date().toISOString(),
      type,
      severity,
      scenarioObjective: scenarioObjectives[type],
      source: {
        city: sourceSeed.city,
        country: sourceSeed.country,
        code: sourceSeed.code,
        lat: jitter(sourceSeed.lat, 0.02),
        lng: jitter(sourceSeed.lng, 0.02),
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

type IntelSignal = {
  provider: "abuseipdb" | "greynoise";
  ip: string;
  countryCode?: string;
  confidence?: number;
  classification?: string;
  noise?: boolean;
};

class IntelBackedDataSource implements AttackDataSource {
  readonly simulated = false;
  private readonly simulator = new SimulatedAttackDataSource();
  private queue: IntelSignal[] = [];
  private refreshing = false;
  private lastRefresh = 0;

  constructor(public readonly name: "abuseipdb" | "greynoise") {}

  nextDelayMs(multiplier = 1): number {
    return Math.max(85, 260 / Math.max(multiplier, 0.25));
  }

  private severityFromConfidence(confidence = 40): Severity {
    if (confidence >= 90) {
      return "Critical";
    }
    if (confidence >= 70) {
      return "High";
    }
    if (confidence >= 40) {
      return "Medium";
    }
    return "Low";
  }

  private typeFromSignal(signal: IntelSignal): AttackType {
    const tag = `${signal.classification ?? ""}`.toLowerCase();
    if (tag.includes("scan")) {
      return "Port Scan";
    }
    if (tag.includes("bruteforce") || tag.includes("ssh")) {
      return "Brute Force";
    }
    if (tag.includes("malware")) {
      return "Malware";
    }
    if (signal.provider === "greynoise" && signal.noise) {
      return "Port Scan";
    }
    if ((signal.confidence ?? 0) > 85) {
      return "DDoS";
    }
    return randomFrom(ATTACK_TYPES);
  }

  private eventFromSignal(signal: IntelSignal): AttackEvent {
    const sourceSeed = byCountryCode(signal.countryCode) ?? randomCountry("source");
    let targetSeed = randomCountry("target");

    while (targetSeed.code === sourceSeed.code) {
      targetSeed = randomCountry("target");
    }

    const type = this.typeFromSignal(signal);
    const severity = this.severityFromConfidence(signal.confidence);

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

  private async refreshAbuseIpDb() {
    const apiKey = process.env.ABUSEIPDB_API_KEY;
    if (!apiKey) {
      return;
    }

    const response = await fetch("https://api.abuseipdb.com/api/v2/blacklist?confidenceMinimum=75&limit=100", {
      headers: {
        Key: apiKey,
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return;
    }

    const payload = (await response.json()) as {
      data?: Array<{ ipAddress: string; countryCode?: string; abuseConfidenceScore?: number; usageType?: string }>;
    };

    const entries = (payload.data ?? []).map((item) => ({
      provider: "abuseipdb" as const,
      ip: item.ipAddress,
      countryCode: item.countryCode,
      confidence: item.abuseConfidenceScore,
      classification: item.usageType,
    }));

    if (entries.length > 0) {
      this.queue = entries;
    }
  }

  private async refreshGreyNoise() {
    const apiKey = process.env.GREYNOISE_API_KEY;
    if (!apiKey) {
      return;
    }

    const seedIps = ["45.146.164.110", "185.220.101.34", "45.95.147.10", "91.134.128.0", "176.65.148.17"];

    const responses = await Promise.all(
      seedIps.map(async (ip) => {
        const response = await fetch(`https://api.greynoise.io/v3/community/${ip}`, {
          headers: {
            key: apiKey,
            Accept: "application/json",
          },
          cache: "no-store",
        });

        if (!response.ok) {
          return null;
        }

        const payload = (await response.json()) as {
          ip?: string;
          noise?: boolean;
          classification?: string;
          country?: string;
        };

        return {
          provider: "greynoise" as const,
          ip: payload.ip ?? ip,
          countryCode: payload.country,
          classification: payload.classification,
          noise: payload.noise,
          confidence: payload.noise ? 80 : 45,
        } satisfies IntelSignal;
      }),
    );

    const entries = responses.filter((item): item is NonNullable<typeof item> => item !== null);
    if (entries.length > 0) {
      this.queue = entries;
    }
  }

  private async refreshIfNeeded() {
    const now = Date.now();
    if (this.refreshing || now - this.lastRefresh < 60_000) {
      return;
    }

    this.refreshing = true;
    try {
      if (this.name === "abuseipdb") {
        await this.refreshAbuseIpDb();
      }

      if (this.name === "greynoise") {
        await this.refreshGreyNoise();
      }

      this.lastRefresh = now;
    } finally {
      this.refreshing = false;
    }
  }

  async nextEvent(): Promise<AttackEvent> {
    await this.refreshIfNeeded();
    const intel = this.queue.length > 0 ? this.queue[Math.floor(Math.random() * this.queue.length)] : null;
    if (!intel) {
      return this.simulator.nextEvent();
    }

    return this.eventFromSignal(intel);
  }
}

export const createDataSource = (): AttackDataSource => {
  const configured = (process.env.ATTACK_DATA_SOURCE ?? "simulator").toLowerCase();
  switch (configured) {
    case "abuseipdb":
      return process.env.ABUSEIPDB_API_KEY ? new IntelBackedDataSource("abuseipdb") : new SimulatedAttackDataSource();
    case "greynoise":
      return process.env.GREYNOISE_API_KEY ? new IntelBackedDataSource("greynoise") : new SimulatedAttackDataSource();
    case "abusech":
    case "cloudflare":
      return new SimulatedAttackDataSource();
    default:
      return new SimulatedAttackDataSource();
  }
};
