"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, DollarSign, Target, TrendingUp, RefreshCw, Loader2, ChevronDown, Trophy, AlertTriangle, Sparkles } from "lucide-react";
import MetricCard from "../MetricCard";
import StatusDot from "../StatusDot";
import { SkeletonCard } from "../Skeleton";
import EmptyState from "../EmptyState";
import { useFetch } from "@/lib/hooks";
import clsx from "clsx";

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

interface BotData {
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
}

function MiniPnlChart({ data }: { data: DailyPnl[] }) {
  if (!data || data.length === 0) return null;
  const values = data.map((d) => d.pnl);
  const max = Math.max(...values.map(Math.abs), 0.01);
  const w = 100;
  const h = 40;
  const barW = w / values.length;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      className="w-full h-10"
      role="img"
      aria-label={`Daily PnL last ${values.length} days`}
    >
      {values.map((v, i) => {
        const barH = (Math.abs(v) / max) * (h / 2 - 2);
        const y = v >= 0 ? h / 2 - barH : h / 2;
        const date = data[i]?.date ?? `day ${i + 1}`;
        return (
          <rect
            key={i}
            x={i * barW + 1}
            y={y}
            width={Math.max(barW - 2, 1)}
            height={Math.max(barH, 0.5)}
            rx="1"
            fill={v >= 0 ? "#5dd9a3" : "#e87171"}
            opacity={0.85}
          >
            <title>{date}: {v >= 0 ? "+" : ""}${v.toFixed(2)}</title>
          </rect>
        );
      })}
      <line
        x1="0"
        y1={h / 2}
        x2={w}
        y2={h / 2}
        stroke="rgba(255, 255, 255, 0.12)"
        strokeWidth="0.3"
      />
    </svg>
  );
}

function BotDetailCard({ bot }: { bot: BotData }) {
  const [expanded, setExpanded] = useState(false);
  const coins = bot.coins ? Object.entries(bot.coins).sort((a, b) => b[1].profit - a[1].profit) : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass gradient-border rounded-2xl overflow-hidden"
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-5 py-4 flex items-center justify-between hover:bg-bg-surface-hover/30 transition-colors"
      >
        <div className="flex items-center gap-4">
          <StatusDot status={bot.status} />
          <div className="text-left">
            <div className="text-sm font-semibold text-text-primary">{bot.name}</div>
            <div className="text-[10px] text-text-muted font-mono">{bot.server} &middot; {bot.lastTrade}</div>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className={clsx("text-sm font-bold font-mono", bot.pnlTotal >= 0 ? "text-neon-green" : "text-neon-red")}>
              {bot.pnlTotal >= 0 ? "+" : ""}${bot.pnlTotal.toFixed(2)}
            </div>
            <div className="text-[10px] text-text-muted">
              {bot.trades.toLocaleString()} trades &middot; {bot.winRate}% WR
            </div>
          </div>
          {bot.dailyPnl && bot.dailyPnl.length > 0 && (
            <div className="w-24 hidden md:block">
              <MiniPnlChart data={bot.dailyPnl} />
            </div>
          )}
          <ChevronDown
            size={16}
            className={clsx("text-text-muted transition-transform duration-200", expanded && "rotate-180")}
          />
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 border-t border-border pt-4 space-y-4">
              {/* Summary stats row */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-bg-elevated/50 rounded-xl p-3">
                  <div className="text-[10px] text-text-muted uppercase tracking-wider mb-1">Wins / Losses</div>
                  <div className="text-sm font-mono">
                    <span className="text-neon-green">{bot.wins}W</span>
                    <span className="text-text-muted"> / </span>
                    <span className="text-neon-red">{bot.losses}L</span>
                  </div>
                </div>
                <div className="bg-bg-elevated/50 rounded-xl p-3">
                  <div className="text-[10px] text-text-muted uppercase tracking-wider mb-1">Win Rate</div>
                  <div className={clsx("text-sm font-mono font-bold", bot.winRate >= 60 ? "text-neon-green" : bot.winRate >= 50 ? "text-neon-amber" : "text-neon-red")}>
                    {bot.winRate}%
                  </div>
                </div>
                <div className="bg-bg-elevated/50 rounded-xl p-3">
                  <div className="text-[10px] text-text-muted uppercase tracking-wider mb-1">Avg PnL/trade</div>
                  <div className={clsx("text-sm font-mono", (bot.avgPnlPerTrade ?? 0) >= 0 ? "text-neon-green" : "text-neon-red")}>
                    {(bot.avgPnlPerTrade ?? 0) >= 0 ? "+" : ""}${(bot.avgPnlPerTrade ?? 0).toFixed(4)}
                  </div>
                </div>
                <div className="bg-bg-elevated/50 rounded-xl p-3">
                  <div className="text-[10px] text-text-muted uppercase tracking-wider mb-1">Best / Worst</div>
                  <div className="text-sm font-mono">
                    {bot.bestCoin ? (
                      <>
                        <span className="text-neon-green">{bot.bestCoin}</span>
                        {bot.worstCoin && bot.worstCoin !== bot.bestCoin && (
                          <><span className="text-text-muted"> / </span><span className="text-neon-red">{bot.worstCoin}</span></>
                        )}
                      </>
                    ) : <span className="text-text-muted">—</span>}
                  </div>
                </div>
              </div>

              {/* Daily PnL chart */}
              {bot.dailyPnl && bot.dailyPnl.length > 0 && (
                <div>
                  <div className="text-[10px] text-text-muted uppercase tracking-wider mb-2">Daily PnL (last 14d)</div>
                  <div className="flex items-end gap-1 h-20">
                    {bot.dailyPnl.map((d, i) => {
                      const maxVal = Math.max(...bot.dailyPnl!.map((x) => Math.abs(x.pnl)), 0.01);
                      const h = (Math.abs(d.pnl) / maxVal) * 60;
                      return (
                        <div key={i} className="group relative flex-1 flex flex-col items-center justify-end h-full">
                          <div className="absolute bottom-full mb-1 hidden group-hover:block z-20 pointer-events-none">
                            <div className="glass rounded-lg px-2 py-1 text-[9px] whitespace-nowrap border border-border shadow-lg" style={{ background: "#1a1612" }}>
                              <div className={clsx("font-mono font-medium", d.pnl >= 0 ? "text-neon-green" : "text-neon-red")}>
                                {d.pnl >= 0 ? "+" : ""}${d.pnl.toFixed(2)}
                              </div>
                              <div className="text-text-muted">{d.date}</div>
                            </div>
                          </div>
                          <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: Math.max(h, 2) }}
                            transition={{ duration: 0.4, delay: i * 0.03 }}
                            className={clsx(
                              "w-full rounded-t-sm",
                              d.pnl >= 0 ? "bg-neon-green/70" : "bg-neon-red/70",
                            )}
                          />
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex justify-between mt-1 text-[8px] text-text-muted font-mono">
                    <span>{bot.dailyPnl[0].date.slice(5)}</span>
                    <span>{bot.dailyPnl[bot.dailyPnl.length - 1].date.slice(5)}</span>
                  </div>
                </div>
              )}

              {/* Per-coin breakdown */}
              {coins.length > 0 && (
                <div>
                  <div className="text-[10px] text-text-muted uppercase tracking-wider mb-2">By Coin</div>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                    {coins.map(([coin, stats]) => (
                      <div key={coin} className="bg-bg-elevated/40 rounded-xl p-3 flex items-center justify-between">
                        <div>
                          <div className="text-xs text-text-primary font-mono font-medium">{coin}</div>
                          <div className="text-[9px] text-text-muted">{stats.wins}W / {stats.losses}L</div>
                        </div>
                        <div className="text-right">
                          <div className={clsx("text-xs font-mono font-bold", stats.profit >= 0 ? "text-neon-green" : "text-neon-red")}>
                            {stats.profit >= 0 ? "+" : ""}{stats.profit.toFixed(2)}
                          </div>
                          <div className="text-[9px] text-text-muted">{stats.trades} tr</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function BotsTab() {
  const { data: bots, loading, error, refetch } = useFetch<BotData[]>("/api/bots", 60000);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const totalPnl = bots?.reduce((s, b) => s + b.pnlTotal, 0) ?? 0;
  const totalTrades = bots?.reduce((s, b) => s + b.trades, 0) ?? 0;
  const totalWins = bots?.reduce((s, b) => s + b.wins, 0) ?? 0;
  const totalLosses = bots?.reduce((s, b) => s + b.losses, 0) ?? 0;
  const avgWinRate = totalWins + totalLosses > 0 ? Math.round((totalWins / (totalWins + totalLosses)) * 100) : 0;

  const topBot = bots?.length ? bots.reduce((a, b) => b.pnlTotal > a.pnlTotal ? b : a) : null;
  const worstBot = bots?.length ? bots.reduce((a, b) => b.pnlTotal < a.pnlTotal ? b : a) : null;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Trading Bots</h1>
          <p className="text-sm text-text-secondary mt-1">Trading bot performance (demo data)</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={async () => {
              if (!bots?.length) return;
              setAiLoading(true);
              try {
                const res = await fetch("/api/ai", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ action: "analyze-bots", data: bots }),
                });
                const data = await res.json();
                setAiAnalysis(data.analysis || data.error || "No response");
              } catch (e) {
                setAiAnalysis(`Error: ${e instanceof Error ? e.message : "unknown"}`);
              }
              setAiLoading(false);
            }}
            disabled={aiLoading || !bots?.length}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-neon-purple/10 text-neon-purple border border-neon-purple/20 rounded-lg text-xs hover:bg-neon-purple/20 transition-all disabled:opacity-40"
          >
            {aiLoading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
            AI Analysis
          </button>
          <button
            onClick={refetch}
            className="flex items-center gap-2 px-3 py-1.5 glass rounded-lg text-xs text-text-secondary hover:text-text-primary transition-colors"
          >
            {loading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="glass rounded-xl p-4 border-l-2 border-neon-red text-sm text-neon-red">{error}</div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          title="Total PnL"
          value={`${totalPnl >= 0 ? "+" : ""}$${totalPnl.toFixed(2)}`}
          icon={<DollarSign size={18} />}
          color={totalPnl >= 0 ? "green" : "red"}
          delay={0}
        />
        <MetricCard
          title="Total Trades"
          value={totalTrades.toLocaleString()}
          subtitle={`${bots?.length ?? 0} bots`}
          icon={<Target size={18} />}
          color="cyan"
          delay={0.08}
        />
        <MetricCard
          title="Win Rate"
          value={`${avgWinRate}%`}
          subtitle={`${totalWins}W / ${totalLosses}L`}
          icon={<TrendingUp size={18} />}
          color={avgWinRate >= 60 ? "green" : avgWinRate >= 50 ? "amber" : "red"}
          delay={0.16}
        />
        <MetricCard
          title="Best Bot"
          value={topBot?.name ?? "—"}
          subtitle={topBot ? `${topBot.pnlTotal >= 0 ? "+" : ""}$${topBot.pnlTotal.toFixed(2)}` : ""}
          icon={<Trophy size={18} />}
          color="purple"
          delay={0.24}
        />
      </div>

      {/* AI Analysis result */}
      {aiAnalysis && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass gradient-border rounded-2xl p-5"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sparkles size={14} className="text-neon-purple" />
              <span className="text-sm font-semibold text-text-primary">Gemini AI Analysis</span>
            </div>
            <button onClick={() => setAiAnalysis(null)} className="text-text-muted hover:text-text-primary text-xs">
              Закрыть
            </button>
          </div>
          <div className="text-xs text-text-secondary whitespace-pre-wrap leading-relaxed font-mono">
            {aiAnalysis}
          </div>
        </motion.div>
      )}

      {/* Risk alert */}
      {worstBot && worstBot.pnlTotal < -100 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-4 border-l-2 border-neon-red"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle size={14} className="text-neon-red" />
            <span className="text-xs text-neon-red font-medium">
              {worstBot.name} is at ${worstBot.pnlTotal.toFixed(2)} — review needed
            </span>
          </div>
        </motion.div>
      )}

      {loading && !bots ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : !bots || bots.length === 0 ? (
        <EmptyState
          icon={Bot}
          title="No bots reporting yet"
          description="Once a bot writes its first trade, it will appear here with PnL, win-rate and per-coin breakdown."
        />
      ) : (
        <div className="space-y-3">
          {bots.map((bot) => (
            <BotDetailCard key={bot.name} bot={bot} />
          ))}
        </div>
      )}
    </motion.div>
  );
}
