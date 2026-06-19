#!/usr/bin/env node
/**
 * Background alert checker — runs via cron every 1-5 minutes.
 * Reads alerts.json, checks prices via Yahoo Finance, sends Telegram notifications.
 * Works independently of the Next.js dashboard.
 *
 * Setup:
 *   crontab -e
 *   * /2 * * * * cd /path/to/nfa-dashboard && node scripts/alert-cron.js >> /tmp/nfa-alerts.log 2>&1
 *
 * Env vars (from .env.local):
 *   TG_BOT_TOKEN, TG_CHAT_ID
 */

const fs = require("fs");
const path = require("path");

// Load .env.local
const envPath = path.join(__dirname, "..", ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf-8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq > 0) {
      const key = trimmed.slice(0, eq);
      const val = trimmed.slice(eq + 1);
      if (!process.env[key]) process.env[key] = val;
    }
  }
}

const DATA_DIR = path.join(__dirname, "..", "data");
const ALERTS_FILE = path.join(DATA_DIR, "alerts.json");

const SYMBOL_MAP = {
  CL: "CL=F", GC: "GC=F", SI: "SI=F", NG: "NG=F",
  ES: "ES=F", NQ: "NQ=F", YM: "YM=F", RTY: "RTY=F",
  BTC: "BTC-USD", ETH: "ETH-USD", SOL: "SOL-USD",
  XRP: "XRP-USD", DOGE: "DOGE-USD", BNB: "BNB-USD",
  ADA: "ADA-USD", AVAX: "AVAX-USD", MATIC: "MATIC-USD",
};

function loadAlerts() {
  if (!fs.existsSync(ALERTS_FILE)) return [];
  try { return JSON.parse(fs.readFileSync(ALERTS_FILE, "utf-8")); }
  catch { return []; }
}

function saveAlerts(alerts) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = ALERTS_FILE + ".tmp." + process.pid;
  fs.writeFileSync(tmp, JSON.stringify(alerts, null, 2));
  fs.renameSync(tmp, ALERTS_FILE);
}

function resolveSymbol(input) {
  const upper = input.toUpperCase().replace("$", "");
  return SYMBOL_MAP[upper] || upper;
}

async function fetchPrice(yahooSymbol) {
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?interval=1m&range=1d`;
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.chart?.result?.[0]?.meta?.regularMarketPrice ?? null;
  } catch { return null; }
}

async function sendTelegram(text) {
  const token = process.env.TG_BOT_TOKEN;
  const chatId = process.env.TG_CHAT_ID;
  if (!token || !chatId) { console.error("[cron] TG_BOT_TOKEN or TG_CHAT_ID not set"); return false; }
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" }),
    });
    return res.ok;
  } catch (e) { console.error("[cron] TG send error:", e.message); return false; }
}

async function main() {
  const alerts = loadAlerts();
  const active = alerts.filter((a) => a.enabled && !a.triggered);
  if (active.length === 0) {
    console.log(`[${new Date().toISOString()}] No active alerts`);
    return;
  }

  const symbols = [...new Set(active.map((a) => resolveSymbol(a.symbol)))];
  const prices = {};
  await Promise.allSettled(symbols.map(async (sym) => {
    const price = await fetchPrice(sym);
    if (price !== null) prices[sym] = price;
  }));

  let changed = false;
  let triggered = 0;

  for (const alert of alerts) {
    const sym = resolveSymbol(alert.symbol);
    const price = prices[sym];
    if (price === undefined) continue;

    const prevPrice = alert.currentPrice;
    alert.previousPrice = prevPrice;
    alert.currentPrice = price;
    changed = true;

    if (!alert.enabled || alert.triggered) continue;

    let shouldTrigger = false;
    if (alert.direction === "above" && price >= alert.targetPrice) shouldTrigger = true;
    else if (alert.direction === "below" && price <= alert.targetPrice) shouldTrigger = true;
    else if (alert.direction === "cross" && prevPrice !== undefined) {
      if ((prevPrice < alert.targetPrice && price >= alert.targetPrice) ||
          (prevPrice > alert.targetPrice && price <= alert.targetPrice)) {
        shouldTrigger = true;
      }
    }

    if (shouldTrigger) {
      alert.triggered = true;
      alert.lastTriggered = new Date().toISOString();
      triggered++;

      const dirLabel = alert.direction === "above" ? "above" : alert.direction === "below" ? "below" : "crossed";
      const msg = `🔔 <b>Price Alert</b>\n\n<b>${alert.symbol}</b> is now <b>$${price.toFixed(2)}</b>\nTarget: $${alert.targetPrice} (${dirLabel})\n${alert.note ? `Note: ${alert.note}` : ""}`;
      await sendTelegram(msg);
    }
  }

  if (changed) saveAlerts(alerts);
  console.log(`[${new Date().toISOString()}] Checked ${active.length} alerts, ${triggered} triggered, ${Object.keys(prices).length}/${symbols.length} prices fetched`);
}

main().catch((e) => console.error("[cron] Fatal:", e));
