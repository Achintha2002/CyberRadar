import { mkdir, readFile, appendFile } from "node:fs/promises";
import path from "node:path";
import type { AttackEvent } from "@/lib/dataSource";

const MAX_HISTORY = Number(process.env.HISTORY_LIMIT ?? "2000");
const dataDir = path.join(process.cwd(), ".data");
const historyFile = path.join(dataDir, "events.jsonl");

let loaded = false;
let cache: AttackEvent[] = [];
let writeChain = Promise.resolve();

const loadCache = async () => {
  if (loaded) {
    return;
  }

  loaded = true;
  try {
    const raw = await readFile(historyFile, "utf8");
    const lines = raw.split("\n").filter(Boolean);
    const parsed: AttackEvent[] = [];

    for (const line of lines.slice(-MAX_HISTORY)) {
      try {
        parsed.push(JSON.parse(line) as AttackEvent);
      } catch {
        continue;
      }
    }

    cache = parsed;
  } catch {
    cache = [];
  }
};

const today = () => new Date().toISOString().slice(0, 10);

export const persistEvent = async (event: AttackEvent) => {
  await loadCache();

  cache.push(event);
  if (cache.length > MAX_HISTORY) {
    cache = cache.slice(-MAX_HISTORY);
  }

  writeChain = writeChain
    .then(async () => {
      await mkdir(dataDir, { recursive: true });
      await appendFile(historyFile, `${JSON.stringify(event)}\n`, "utf8");
    })
    .catch(() => undefined);

  await writeChain;
};

export const readRecentEvents = async (limit = 120) => {
  await loadCache();
  const clamped = Math.min(Math.max(limit, 1), 1000);
  const events = cache.slice(-clamped).reverse();
  const totalToday = cache.filter((item) => item.timestamp.startsWith(today())).length;

  return {
    events,
    totalToday,
    totalStored: cache.length,
  };
};
