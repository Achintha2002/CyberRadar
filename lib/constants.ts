export const CYBER_COLORS = {
  bg: "#05070f",
  cyan: "#00f0ff",
  electricBlue: "#3b82f6",
  magenta: "#ff2e9a",
  purple: "#8b5cf6",
  lime: "#a3ff12",
  amber: "#ffb020",
  red: "#ff3b3b",
} as const;

export const ATTACK_TYPES = [
  "DDoS",
  "Malware",
  "Phishing",
  "Ransomware",
  "Brute Force",
  "SQL Injection",
  "Port Scan",
  "Zero-Day",
] as const;

export const SEVERITIES = ["Low", "Medium", "High", "Critical"] as const;

export const ATTACK_TYPE_COLORS: Record<(typeof ATTACK_TYPES)[number], string> = {
  DDoS: CYBER_COLORS.cyan,
  Malware: CYBER_COLORS.magenta,
  Phishing: CYBER_COLORS.electricBlue,
  Ransomware: CYBER_COLORS.red,
  "Brute Force": CYBER_COLORS.lime,
  "SQL Injection": CYBER_COLORS.purple,
  "Port Scan": CYBER_COLORS.amber,
  "Zero-Day": "#f472b6",
};

export const SEVERITY_COLORS: Record<(typeof SEVERITIES)[number], string> = {
  Low: "#67e8f9",
  Medium: "#facc15",
  High: "#fb7185",
  Critical: CYBER_COLORS.red,
};

export type CountrySeed = {
  code: string;
  country: string;
  lat: number;
  lng: number;
  sourceWeight: number;
  targetWeight: number;
};

export const COUNTRY_SEEDS: CountrySeed[] = [
  { code: "US", country: "United States", lat: 38.9, lng: -77.0, sourceWeight: 12, targetWeight: 14 },
  { code: "CN", country: "China", lat: 39.9, lng: 116.4, sourceWeight: 16, targetWeight: 8 },
  { code: "RU", country: "Russia", lat: 55.8, lng: 37.6, sourceWeight: 13, targetWeight: 7 },
  { code: "DE", country: "Germany", lat: 52.5, lng: 13.4, sourceWeight: 7, targetWeight: 9 },
  { code: "GB", country: "United Kingdom", lat: 51.5, lng: -0.13, sourceWeight: 7, targetWeight: 8 },
  { code: "FR", country: "France", lat: 48.8, lng: 2.3, sourceWeight: 6, targetWeight: 8 },
  { code: "IN", country: "India", lat: 28.6, lng: 77.2, sourceWeight: 11, targetWeight: 10 },
  { code: "JP", country: "Japan", lat: 35.6, lng: 139.7, sourceWeight: 6, targetWeight: 10 },
  { code: "KR", country: "South Korea", lat: 37.5, lng: 127.0, sourceWeight: 6, targetWeight: 9 },
  { code: "BR", country: "Brazil", lat: -15.8, lng: -47.9, sourceWeight: 8, targetWeight: 9 },
  { code: "CA", country: "Canada", lat: 45.4, lng: -75.7, sourceWeight: 6, targetWeight: 8 },
  { code: "AU", country: "Australia", lat: -35.3, lng: 149.1, sourceWeight: 5, targetWeight: 7 },
  { code: "TR", country: "Turkey", lat: 39.9, lng: 32.8, sourceWeight: 6, targetWeight: 5 },
  { code: "IR", country: "Iran", lat: 35.7, lng: 51.4, sourceWeight: 7, targetWeight: 5 },
  { code: "UA", country: "Ukraine", lat: 50.4, lng: 30.5, sourceWeight: 5, targetWeight: 4 },
  { code: "SG", country: "Singapore", lat: 1.3, lng: 103.8, sourceWeight: 4, targetWeight: 5 },
  { code: "MX", country: "Mexico", lat: 19.4, lng: -99.1, sourceWeight: 5, targetWeight: 6 },
  { code: "NL", country: "Netherlands", lat: 52.3, lng: 4.9, sourceWeight: 5, targetWeight: 6 },
  { code: "SE", country: "Sweden", lat: 59.3, lng: 18.1, sourceWeight: 4, targetWeight: 5 },
  { code: "ZA", country: "South Africa", lat: -25.7, lng: 28.2, sourceWeight: 4, targetWeight: 5 },
];

export const PORTS = [22, 23, 53, 80, 110, 143, 443, 445, 3306, 3389, 5432, 8080] as const;

export const PROTOCOLS = ["TCP", "UDP", "HTTP", "HTTPS", "SMTP", "DNS"] as const;
