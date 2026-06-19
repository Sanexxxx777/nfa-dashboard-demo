import { NextRequest, NextResponse } from "next/server";
import { SERVERS, getCached, setCache } from "@/lib/ssh";
import { checkAuth } from "@/lib/auth";

const CACHE_KEY = "servers";
const CACHE_TTL = 20_000;

interface ProcessInfo {
  name: string;
  status: string;
  cpu: string;
  mem: string;
  type: "pm2" | "screen";
}

interface ServerMetrics {
  id: string;
  name: string;
  ip: string;
  status: "online" | "error";
  cpu: number;
  load: string;
  ram: { used: number; total: number };
  disk: { used: number; total: number; percent: number };
  uptime: string;
  processes: ProcessInfo[];
  error?: string;
}

/**
 * Demo build: instead of fetching live metrics over SSH, we return a static,
 * plausible snapshot per server. No external connections are made.
 */
const MOCK_METRICS: Record<string, Omit<ServerMetrics, "id" | "name" | "ip">> = {
  s1: {
    status: "online",
    cpu: 34,
    load: "1.12",
    ram: { used: 9.4, total: 16 },
    disk: { used: 142, total: 240, percent: 59 },
    uptime: "18 days, 4 hours",
    processes: [
      { name: "bot-alpha-5m", status: "online", cpu: "6%", mem: "182MB", type: "pm2" },
      { name: "bot-alpha-15m", status: "online", cpu: "4%", mem: "164MB", type: "pm2" },
      { name: "bot-beta", status: "online", cpu: "3%", mem: "151MB", type: "pm2" },
      { name: "ws-relay", status: "online", cpu: "2%", mem: "98MB", type: "pm2" },
    ],
  },
  s2: {
    status: "online",
    cpu: 21,
    load: "0.64",
    ram: { used: 5.1, total: 8 },
    disk: { used: 78, total: 120, percent: 65 },
    uptime: "9 days, 22 hours",
    processes: [
      { name: "bot-gamma", status: "online", cpu: "3%", mem: "133MB", type: "pm2" },
      { name: "dashboard", status: "online", cpu: "5%", mem: "210MB", type: "pm2" },
      { name: "data-collector", status: "online", cpu: "-", mem: "-", type: "screen" },
    ],
  },
  s3: {
    status: "online",
    cpu: 12,
    load: "0.30",
    ram: { used: 3.2, total: 8 },
    disk: { used: 44, total: 120, percent: 37 },
    uptime: "31 days, 7 hours",
    processes: [
      { name: "worker", status: "online", cpu: "2%", mem: "120MB", type: "pm2" },
    ],
  },
};

function getServerMetrics(server: typeof SERVERS[number]): ServerMetrics {
  const m = MOCK_METRICS[server.id] ?? {
    status: "online" as const,
    cpu: 0,
    load: "0.00",
    ram: { used: 0, total: 0 },
    disk: { used: 0, total: 0, percent: 0 },
    uptime: "?",
    processes: [],
  };
  return { id: server.id, name: server.name, ip: server.ip, ...m };
}

export async function GET(req: NextRequest) {
  const deny = checkAuth(req);
  if (deny) return deny;
  const cached = getCached<unknown[]>(CACHE_KEY, CACHE_TTL);
  if (cached) {
    return NextResponse.json(cached, {
      headers: { "X-Cache": "HIT", "Cache-Control": "private, max-age=20" },
    });
  }

  const results = SERVERS.map(getServerMetrics);
  setCache(CACHE_KEY, results);

  return NextResponse.json(results, {
    headers: { "X-Cache": "MISS", "Cache-Control": "private, max-age=20" },
  });
}
