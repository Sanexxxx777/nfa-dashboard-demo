"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  DollarSign,
  FileText,
  AlertCircle,
  CheckSquare,
  Layers,
} from "lucide-react";
import { useFetch } from "@/lib/hooks";
import KpiCard from "../KpiCard";
import HeroChart from "../HeroChart";
import ProjectCompletion from "../ProjectCompletion";
import TeamMembersCard from "../TeamMembersCard";
import TasksCard from "../TasksCard";
import OutreachChart from "../OutreachChart";
import StorageDonut from "../StorageDonut";
import WeeklyReports, { type Report } from "../WeeklyReports";

interface ServerData {
  id: string;
  name: string;
  cpu: number;
  ram: { used: number; total: number };
  disk?: { used: number; total: number; percent?: number };
  status: string;
  processes: { name: string; status: string; type: string }[];
}

interface BotData {
  name: string;
  server: string;
  status: "online" | "warning" | "offline";
  pnlTotal: number;
  trades: number;
  winRate: number;
  lastTrade: string;
  mode?: "live" | "dry_run";
  dailyPnl?: { date: string; pnl: number }[];
}

const heroChartMock = [
  { month: "JAN", thisYear: 0, lastYear: 0 },
  { month: "FEB", thisYear: 0, lastYear: 0 },
  { month: "MAR", thisYear: 0, lastYear: 0 },
  { month: "APR", thisYear: 0, lastYear: 0 },
  { month: "MAY", thisYear: 0, lastYear: 0 },
  { month: "JUN", thisYear: 0, lastYear: 0 },
];

const MONTH_NAMES = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];

interface DailyBucket { day: string; trades: number; pnl?: number }

interface AccountPnl { label: string; address: string; pnl: number; points: { t: number; p: number }[] }
interface TotalPnlData { total: number; accounts: AccountPnl[]; fetchedAt: number }

export default function OverviewTab() {
  const { data: servers } = useFetch<ServerData[]>("/api/servers", 30000);
  const { data: bots } = useFetch<BotData[]>("/api/bots", 60000);
  const { data: pnl } = useFetch<TotalPnlData>("/api/pnl", 5 * 60_000);

  const kpis = useMemo(() => {
    const totalPnl = pnl?.total ?? 0;
    const totalTrades = bots?.reduce((s, b) => s + b.trades, 0) ?? 0;
    const activeBots = bots?.filter((b) => b.status === "online").length ?? 0;
    const totalBots = bots?.length ?? 0;
    const pausedBots = totalBots - activeBots;
    const losingAccounts = pnl?.accounts.filter((a) => a.pnl < 0) ?? [];
    const winningAccounts = pnl?.accounts.filter((a) => a.pnl > 0) ?? [];
    const losses = Math.abs(losingAccounts.reduce((s, a) => s + a.pnl, 0));
    const winners = winningAccounts.length;
    const sign = totalPnl >= 0 ? "+" : "-";
    return {
      totalPnl: `${sign}$${Math.abs(totalPnl).toFixed(2)}`,
      monthSpend: `$${losses.toFixed(2)}`,
      totalTrades: `${totalTrades}`,
      activeAlerts: `${pausedBots}`,
      winners: `${winners}`,
      ongoing: `${activeBots}`,
    };
  }, [bots, pnl]);

  const projectProgress = useMemo(() => {
    const list = (bots ?? []).slice(0, 5).map((b) => ({
      label: b.name.slice(0, 10),
      percent: Math.min(100, Math.round(b.winRate ?? 0)),
    }));
    if (list.length >= 3) return list;
    return [
      { label: "Bot Alpha", percent: 82 },
      { label: "Bot Beta", percent: 64 },
      { label: "Bot Gamma", percent: 58 },
      { label: "Strategy 1", percent: 76 },
      { label: "Strategy 2", percent: 48 },
    ];
  }, [bots]);

  const teamBots = useMemo(() => {
    const list = (bots ?? []).slice(0, 3).map((b) => ({
      initials: b.name
        .split(/[-_\s]/)
        .map((w) => w[0]?.toUpperCase())
        .slice(0, 2)
        .join(""),
      name: b.name,
      role: `${b.server} · ${b.trades} trades`,
    }));
    return list.length >= 3
      ? list
      : [
          { initials: "BA", name: "bot-alpha", role: "Server 1 · trading" },
          { initials: "BB", name: "bot-beta", role: "Server 1 · trading" },
          { initials: "BG", name: "bot-gamma", role: "Server 1 · market-making" },
        ];
  }, [bots]);

  const dailyBuckets = useMemo(() => {
    const map = new Map<string, { trades: number; pnl: number }>();
    (bots ?? []).forEach((b) => {
      (b.dailyPnl ?? []).forEach((d) => {
        if (!d.date) return;
        const cur = map.get(d.date) ?? { trades: 0, pnl: 0 };
        cur.trades += 1;
        cur.pnl += d.pnl ?? 0;
        map.set(d.date, cur);
      });
    });
    const sorted = [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(-7);
    if (sorted.length >= 3) {
      return sorted.map(([date, v]) => ({
        day: date.slice(-5).replace("-", "/"),
        trades: Math.max(1, v.trades * 50),
        pnl: Math.round(v.pnl * 100) / 100,
      }));
    }
    const today = new Date();
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (6 - i));
      const trades = Math.round(60 + Math.random() * 180);
      const pnl = Math.round((Math.random() - 0.4) * 300);
      return { day: `${d.getMonth() + 1}/${d.getDate()}`, trades, pnl };
    });
  }, [bots]);

  const storagePct = useMemo(() => {
    const s2 = servers?.find((sv) => sv.id === "s2" || sv.name?.toLowerCase().includes("server 2"));
    const used = s2?.disk?.percent ?? s2?.disk?.used
      ? Math.round(((s2?.disk?.used ?? 0) / (s2?.disk?.total ?? 1)) * 100)
      : 61;
    return {
      used,
      yourFiles: Math.max(0, Math.round(used * 0.72)),
      system: Math.max(0, Math.round(used * 0.28)),
    };
  }, [servers]);

  const heroChart = useMemo(() => {
    if (!pnl?.accounts?.length) {
      return { data: heroChartMock, total: "$0.00", delta: "0.00%", trend: "up" as const, deltaStatus: "No data", label: "Total PnL" };
    }
    const monthSums = new Map<string, number>();
    for (const acc of pnl.accounts) {
      const byMonth = new Map<string, number>();
      for (const pt of acc.points) {
        const d = new Date(pt.t * 1000);
        const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
        byMonth.set(key, pt.p);
      }
      for (const [k, v] of byMonth) {
        monthSums.set(k, (monthSums.get(k) ?? 0) + v);
      }
    }
    const sorted = [...monthSums.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(-6);
    const data = sorted.map(([k, v], i) => {
      const monthIdx = parseInt(k.split("-")[1], 10) - 1;
      return {
        month: MONTH_NAMES[monthIdx] ?? k,
        thisYear: Math.round(v * 100) / 100,
        lastYear: i > 0 ? Math.round((sorted[i - 1][1]) * 100) / 100 : Math.round(v * 100) / 100,
      };
    });
    const total = pnl.total;
    const prev = sorted.length >= 2 ? sorted[sorted.length - 2][1] : 0;
    const deltaPct = prev !== 0 ? ((total - prev) / Math.abs(prev)) * 100 : 0;
    const trend: "up" | "down" = total >= prev ? "up" : "down";
    const sign = total >= 0 ? "+" : "-";
    return {
      data: data.length ? data : heroChartMock,
      total: `${sign}$${Math.abs(total).toFixed(2)}`,
      delta: `${deltaPct >= 0 ? "+" : ""}${deltaPct.toFixed(2)}%`,
      trend,
      deltaStatus: total >= 0 ? "Profitable" : "Drawdown",
      label: "Total PnL (all accounts)",
    };
  }, [pnl]);

  const reports = useMemo<Report[]>(() => {
    const mapStatus = (b: BotData): Report["status"] => {
      if (b.mode === "dry_run") return "paper";
      if (b.status === "online") return "active";
      if (b.status === "offline") return "offline";
      return "stale";
    };
    return (bots ?? [])
      .slice()
      .sort((a, b) => Math.abs(b.pnlTotal) - Math.abs(a.pnlTotal))
      .slice(0, 7)
      .map((b) => ({
        name: b.name,
        status: mapStatus(b),
        trades: b.trades,
        pnl: b.pnlTotal,
        lastTrade: b.lastTrade,
        mode: b.mode,
      }));
  }, [bots]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div
        className="grid gap-3"
        style={{ gridTemplateColumns: "1.5fr repeat(5, 1fr)" }}
      >
        <KpiCard
          icon={<BarChart3 size={16} />}
          label="Total PnL (all bots)"
          value={kpis.totalPnl}
          variant="hero"
          delay={0}
        />
        <KpiCard
          icon={<DollarSign size={16} />}
          label="Losses"
          value={kpis.monthSpend}
          delay={0.06}
        />
        <KpiCard
          icon={<FileText size={16} />}
          label="Trades"
          value={kpis.totalTrades}
          delay={0.12}
        />
        <KpiCard
          icon={<AlertCircle size={16} />}
          label="Paused Bots"
          value={kpis.activeAlerts}
          delay={0.18}
        />
        <KpiCard
          icon={<CheckSquare size={16} />}
          label="Winners"
          value={kpis.winners}
          delay={0.24}
        />
        <KpiCard
          icon={<Layers size={16} />}
          label="Active Bots"
          value={kpis.ongoing}
          delay={0.3}
        />
      </div>

      <div
        className="grid gap-3"
        style={{ gridTemplateColumns: "1.1fr 1fr" }}
      >
        <HeroChart
          data={heroChart.data}
          total={heroChart.total}
          delta={heroChart.delta}
          trend={heroChart.trend}
          label={heroChart.label}
          deltaStatus={heroChart.deltaStatus}
        />
        <ProjectCompletion items={projectProgress} title="Bot Performance" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <TeamMembersCard members={teamBots} title="Active Bots" />
        <TasksCard title="Tasks" />
        <OutreachChart
          data={dailyBuckets}
          title="Daily Trades"
        />
        <StorageDonut
          usedPercent={storagePct.used}
          yourFilesPercent={storagePct.yourFiles}
          systemPercent={storagePct.system}
          title="Server Storage"
          period="Server 2"
        />
      </div>

      <WeeklyReports reports={reports} title="Recent Trades" />
    </motion.div>
  );
}
