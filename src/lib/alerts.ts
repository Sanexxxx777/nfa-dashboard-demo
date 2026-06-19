import fs from "fs";
import path from "path";
import { randomBytes } from "crypto";

const DATA_DIR = path.join(process.cwd(), "data");
const ALERTS_FILE = path.join(DATA_DIR, "alerts.json");

export interface PriceAlert {
  id: string;
  symbol: string;
  targetPrice: number;
  direction: "above" | "below" | "cross";
  enabled: boolean;
  triggered: boolean;
  lastTriggered?: string;
  currentPrice?: number;
  previousPrice?: number;  // For cross detection
  createdAt: string;
  note?: string;
}

const SYMBOL_MAP: Record<string, string> = {
  "CL": "CL=F", "GC": "GC=F", "SI": "SI=F", "NG": "NG=F",
  "ES": "ES=F", "NQ": "NQ=F", "YM": "YM=F", "RTY": "RTY=F",
  "BTC": "BTC-USD", "ETH": "ETH-USD", "SOL": "SOL-USD",
  "XRP": "XRP-USD", "DOGE": "DOGE-USD", "BNB": "BNB-USD",
  "ADA": "ADA-USD", "AVAX": "AVAX-USD", "MATIC": "MATIC-USD",
};

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Atomic write to prevent data corruption from concurrent requests
function atomicWrite(filePath: string, data: string): void {
  const tmp = filePath + ".tmp." + process.pid;
  fs.writeFileSync(tmp, data);
  fs.renameSync(tmp, filePath);  // rename is atomic on POSIX
}

export function loadAlerts(): PriceAlert[] {
  ensureDataDir();
  if (!fs.existsSync(ALERTS_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(ALERTS_FILE, "utf-8"));
  } catch {
    return [];
  }
}

export function saveAlerts(alerts: PriceAlert[]): void {
  ensureDataDir();
  atomicWrite(ALERTS_FILE, JSON.stringify(alerts, null, 2));
}

export function generateId(): string {
  return randomBytes(8).toString("hex");
}

export function resolveSymbol(input: string): string {
  const upper = input.toUpperCase().replace("$", "");
  return SYMBOL_MAP[upper] || upper;
}

export async function fetchPrice(yahooSymbol: string): Promise<number | null> {
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?interval=1m&range=1d`;
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const meta = data?.chart?.result?.[0]?.meta;
    return meta?.regularMarketPrice ?? null;
  } catch {
    return null;
  }
}

export async function sendTelegramAlert(text: string): Promise<boolean> {
  const token = process.env.TG_BOT_TOKEN;
  const chatId = process.env.TG_CHAT_ID;
  if (!token || !chatId) {
    console.error("[alerts] TG_BOT_TOKEN or TG_CHAT_ID not set");
    return false;
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" }),
    });
    if (!res.ok) {
      console.error("[alerts] Telegram send failed:", res.status, await res.text());
    }
    return res.ok;
  } catch (e) {
    console.error("[alerts] Telegram send error:", e);
    return false;
  }
}
