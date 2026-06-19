import { NextRequest, NextResponse } from "next/server";
import { getCached, setCache } from "@/lib/ssh";
import { checkAuth } from "@/lib/auth";

const CACHE_KEY = "bots";
const CACHE_TTL = 30_000;

interface CoinStats {
  profit: number;
  wins: number;
  losses: number;
  trades: number;
}

interface DailyPnl {
  date: string;
  pnl: number;
}

interface BotStats {
  name: string;
  server: string;
  status: "online" | "warning" | "offline";
  pnlTotal: number;
  wins: number;
  losses: number;
  trades: number;
  winRate: number;
  lastTrade: string;
  coins?: Record<string, CoinStats>;
  dailyPnl?: DailyPnl[];
  avgPnlPerTrade?: number;
  bestCoin?: string;
  worstCoin?: string;
  kind?: string;
  mode?: "live" | "dry_run";
  group?: string;
  pm2?: string;
  pm2Status?: string;
  skipped?: number;
}

/**
 * Demo build: instead of collecting real bot stats over SSH, we return a
 * static, plausible set of mock bots. No external connections are made.
 */
function lastNDays(n: number): string[] {
  const out: string[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setUTCDate(now.getUTCDate() - i);
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

function dailySeries(values: number[]): DailyPnl[] {
  const days = lastNDays(values.length);
  return days.map((date, i) => ({ date, pnl: values[i] }));
}

const MOCK_BOTS: BotStats[] = [
  {
    name: "Bot Alpha 5m",
    server: "Server 1",
    status: "online",
    pnlTotal: 1284.32,
    wins: 412,
    losses: 188,
    trades: 600,
    winRate: 69,
    lastTrade: "2m ago",
    coins: {
      BTC: { profit: 640.1, wins: 210, losses: 90, trades: 300 },
      ETH: { profit: 420.0, wins: 130, losses: 70, trades: 200 },
      SOL: { profit: 224.22, wins: 72, losses: 28, trades: 100 },
    },
    dailyPnl: dailySeries([120, -40, 210, 90, 160, 70, 180]),
    avgPnlPerTrade: 2.14,
    bestCoin: "BTC",
    worstCoin: "SOL",
    kind: "sqlite",
    mode: "live",
    group: "strategy-1",
    pm2: "bot-alpha-5m",
    pm2Status: "online",
    skipped: 0,
  },
  {
    name: "Bot Alpha 15m",
    server: "Server 1",
    status: "online",
    pnlTotal: 742.5,
    wins: 198,
    losses: 122,
    trades: 320,
    winRate: 62,
    lastTrade: "11m ago",
    coins: {
      BTC: { profit: 410.5, wins: 110, losses: 60, trades: 170 },
      ETH: { profit: 332.0, wins: 88, losses: 62, trades: 150 },
    },
    dailyPnl: dailySeries([60, 80, -30, 110, 40, 90, 120]),
    avgPnlPerTrade: 2.32,
    bestCoin: "BTC",
    worstCoin: "ETH",
    kind: "json",
    mode: "live",
    group: "strategy-1",
    pm2: "bot-alpha-15m",
    pm2Status: "online",
    skipped: 4,
  },
  {
    name: "Bot Beta",
    server: "Server 1",
    status: "warning",
    pnlTotal: -158.9,
    wins: 96,
    losses: 134,
    trades: 230,
    winRate: 42,
    lastTrade: "3h ago",
    coins: {
      ETH: { profit: -98.4, wins: 40, losses: 70, trades: 110 },
      SOL: { profit: -60.5, wins: 56, losses: 64, trades: 120 },
    },
    dailyPnl: dailySeries([-20, 30, -50, -10, 40, -80, 20]),
    avgPnlPerTrade: -0.69,
    bestCoin: "SOL",
    worstCoin: "ETH",
    kind: "sqlite",
    mode: "live",
    group: "strategy-2",
    pm2: "bot-beta",
    pm2Status: "online",
    skipped: 0,
  },
  {
    name: "Bot Gamma (paper)",
    server: "Server 2",
    status: "online",
    pnlTotal: 318.7,
    wins: 142,
    losses: 98,
    trades: 240,
    winRate: 59,
    lastTrade: "27m ago",
    coins: {
      BTC: { profit: 200.2, wins: 80, losses: 40, trades: 120 },
      DOGE: { profit: 118.5, wins: 62, losses: 58, trades: 120 },
    },
    dailyPnl: dailySeries([20, 40, 30, -10, 60, 50, 80]),
    avgPnlPerTrade: 1.33,
    bestCoin: "BTC",
    worstCoin: "DOGE",
    kind: "jsonl",
    mode: "dry_run",
    group: "strategy-3",
    pm2: "bot-gamma",
    pm2Status: "online",
    skipped: 12,
  },
];

async function getAllBots(): Promise<BotStats[]> {
  // Static demo data — sorted by absolute PnL, biggest first.
  return [...MOCK_BOTS].sort((a, b) => Math.abs(b.pnlTotal) - Math.abs(a.pnlTotal));
}

export async function GET(req: NextRequest) {
  const deny = checkAuth(req);
  if (deny) return deny;
  const cached = getCached<unknown[]>(CACHE_KEY, CACHE_TTL);
  if (cached) return NextResponse.json(cached, { headers: { "X-Cache": "HIT" } });

  const bots = await getAllBots();
  setCache(CACHE_KEY, bots);
  return NextResponse.json(bots, { headers: { "X-Cache": "MISS" } });
}
