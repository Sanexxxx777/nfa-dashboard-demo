import { NextRequest, NextResponse } from "next/server";
import { getCached, setCache } from "@/lib/ssh";
import { checkAuth } from "@/lib/auth";

const CACHE_KEY = "pnl_total";
const CACHE_TTL = 5 * 60_000;

interface AccountPnl {
  label: string;
  address: string;
  pnl: number;
  points: { t: number; p: number }[];
}

interface TotalPnlResponse {
  total: number;
  accounts: AccountPnl[];
  fetchedAt: number;
}

// Demo accounts — placeholder addresses, no real wallets.
const ACCOUNTS: { label: string; address: string; pnl: number }[] = [
  { label: "Account 1", address: "0x0000000000000000000000000000000000000001", pnl: 1842.55 },
  { label: "Account 2", address: "0x0000000000000000000000000000000000000002", pnl: 936.20 },
  { label: "Account 3", address: "0x0000000000000000000000000000000000000003", pnl: -214.80 },
  { label: "Account 4", address: "0x0000000000000000000000000000000000000004", pnl: 512.40 },
];

// Static, deterministic demo time-series — 6 months of cumulative PnL points.
function mockPoints(finalPnl: number): { t: number; p: number }[] {
  const months = 6;
  const now = Date.now();
  const fractions = [0.18, 0.41, 0.55, 0.72, 0.88, 1.0];
  return fractions.slice(0, months).map((f, i) => ({
    t: Math.floor((now - (months - 1 - i) * 30 * 24 * 3600 * 1000) / 1000),
    p: Math.round(finalPnl * f * 100) / 100,
  }));
}

// Demo build: no external API calls — return static mock account data.
function getMockAccount(label: string, address: string, pnl: number): AccountPnl {
  return { label, address, pnl, points: mockPoints(pnl) };
}

export async function GET(req: NextRequest) {
  const deny = checkAuth(req);
  if (deny) return deny;

  const cached = getCached<TotalPnlResponse>(CACHE_KEY, CACHE_TTL);
  if (cached) return NextResponse.json(cached, { headers: { "X-Cache": "HIT" } });

  const accounts = ACCOUNTS.map((a) => getMockAccount(a.label, a.address, a.pnl));
  const total = Math.round(accounts.reduce((s, a) => s + a.pnl, 0) * 100) / 100;

  const result: TotalPnlResponse = { total, accounts, fetchedAt: Date.now() };
  setCache(CACHE_KEY, result);
  return NextResponse.json(result, { headers: { "X-Cache": "MISS" } });
}
