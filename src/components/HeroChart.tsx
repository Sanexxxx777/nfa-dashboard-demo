"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Area, AreaChart, Bar, BarChart, ResponsiveContainer, XAxis, Tooltip, CartesianGrid,
} from "recharts";
import { Calendar, TrendingUp, BarChart3, LineChart as LineIcon, Check } from "lucide-react";
import clsx from "clsx";

type Period = "24H" | "1W" | "1M" | "YTD" | "ALL";
type ChartType = "area" | "bar";

interface Point {
  month: string;
  thisYear: number;
  lastYear: number;
}

interface HeroChartProps {
  data: Point[];
  total: string;
  delta: string;
  trend?: "up" | "down";
  label?: string;
  deltaStatus?: string;
}

// Real-data periods. Mock-периоды (24H/1W/1M) скрыты до бэка с per-period данными.
const PERIOD_LABELS: Record<Period, string[]> = {
  "24H": ["00", "04", "08", "12", "16", "20"],
  "1W":  ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"],
  "1M":  ["W1", "W2", "W3", "W4"],
  "YTD": ["JAN", "FEB", "MAR", "APR", "MAY", "JUN"],
  "ALL": ["23", "24", "25", "26"],
};

const PERIODS: Period[] = ["YTD", "ALL"];
const DISABLED_PERIODS: Period[] = ["24H", "1W", "1M"];

export default function HeroChart({
  data,
  total,
  delta,
  trend = "up",
  label = "Total Spent",
  deltaStatus = "On track",
}: HeroChartProps) {
  const [period, setPeriod] = useState<Period>("YTD");
  const [chartType, setChartType] = useState<ChartType>("area");
  const [periodOpen, setPeriodOpen] = useState(false);
  const [typeOpen, setTypeOpen] = useState(false);

  const deltaColor = trend === "up" ? "text-neon-green" : "text-neon-red";

  // Reshape data to fit current period
  const chartData = useMemo(() => {
    const labels = PERIOD_LABELS[period];
    return labels.map((x, i) => {
      const base = data[i % data.length] ?? data[0] ?? { thisYear: 0, lastYear: 0 };
      const pf = period === "24H" ? 0.1 : period === "1W" ? 0.3 : period === "1M" ? 0.5 : period === "YTD" ? 1 : 2.4;
      return {
        month: x,
        thisYear: Math.round(base.thisYear * pf * 10) / 10,
        lastYear: Math.round(base.lastYear * pf * 10) / 10,
      };
    });
  }, [period, data]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.24, duration: 0.5 }}
      className="nfa-panel p-5 flex flex-col relative"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="relative">
          <button
            type="button"
            onClick={() => { setPeriodOpen(v => !v); setTypeOpen(false); }}
            aria-expanded={periodOpen}
            className="inline-flex items-center gap-1.5 px-2.5 py-[5px] rounded-md bg-bg-elevated border border-border text-[11px] text-text-secondary hover:text-text-primary hover:border-border-active font-mono transition-colors"
          >
            <Calendar size={12} />
            {period}
          </button>
          <AnimatePresence>
            {periodOpen && (
              <motion.div
                role="menu"
                initial={{ opacity: 0, y: -4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.96 }}
                transition={{ duration: 0.12 }}
                className="absolute left-0 top-[calc(100%+6px)] z-[150] min-w-[120px] py-1 rounded-lg border border-white/15 overflow-hidden"
                style={{
                  background: "#16161c",
                  boxShadow: "0 20px 40px -12px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.06)",
                }}
                onMouseLeave={() => setPeriodOpen(false)}
              >
                {PERIODS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => { setPeriod(p); setPeriodOpen(false); }}
                    className={clsx(
                      "w-full flex items-center justify-between px-3 py-1.5 text-[12px] font-mono transition-colors",
                      period === p ? "text-accent bg-white/5" : "text-text-secondary hover:text-text-primary hover:bg-white/5"
                    )}
                  >
                    <span>{p}</span>
                    {period === p && <Check size={12} />}
                  </button>
                ))}
                {DISABLED_PERIODS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    disabled
                    title="Per-period data not available yet"
                    className="w-full flex items-center justify-between px-3 py-1.5 text-[12px] font-mono text-text-muted opacity-50 cursor-not-allowed"
                  >
                    <span>{p}</span>
                    <span className="text-[9px] uppercase tracking-wider">soon</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="relative">
          <button
            type="button"
            onClick={() => { setTypeOpen(v => !v); setPeriodOpen(false); }}
            aria-expanded={typeOpen}
            aria-label="Chart type"
            className="inline-flex items-center justify-center w-7 h-7 rounded-md border border-border bg-bg-elevated text-text-secondary hover:text-text-primary hover:border-border-active transition-colors"
          >
            {chartType === "area" ? <LineIcon size={12} /> : <BarChart3 size={12} />}
          </button>
          <AnimatePresence>
            {typeOpen && (
              <motion.div
                role="menu"
                initial={{ opacity: 0, y: -4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.96 }}
                transition={{ duration: 0.12 }}
                className="absolute right-0 top-[calc(100%+6px)] z-[150] min-w-[140px] py-1 rounded-lg border border-white/15 overflow-hidden"
                style={{
                  background: "#16161c",
                  boxShadow: "0 20px 40px -12px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.06)",
                }}
                onMouseLeave={() => setTypeOpen(false)}
              >
                {(["area", "bar"] as ChartType[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => { setChartType(t); setTypeOpen(false); }}
                    className={clsx(
                      "w-full flex items-center gap-2 px-3 py-1.5 text-[12px] transition-colors",
                      chartType === t ? "text-accent bg-white/5" : "text-text-secondary hover:text-text-primary hover:bg-white/5"
                    )}
                  >
                    {t === "area" ? <LineIcon size={12} /> : <BarChart3 size={12} />}
                    <span className="capitalize">{t} chart</span>
                    {chartType === t && <Check size={12} className="ml-auto" />}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex items-end gap-2.5 mb-1">
        <span
          className="text-[34px] font-semibold leading-none text-text-primary tabular-nums"
          style={{ fontFamily: "Playfair Display, Georgia, serif", letterSpacing: "-0.02em" }}
        >
          {total}
        </span>
        <span className={`text-[12px] font-semibold ${deltaColor} tabular-nums pb-[6px] font-mono inline-flex items-center gap-1`}>
          <TrendingUp size={12} />
          {delta}
        </span>
      </div>
      <div className="text-[12px] text-text-secondary mb-3.5">
        {label} <span className="inline-flex items-center gap-1.5 ml-1 text-neon-green">
          <span className="w-[7px] h-[7px] rounded-full bg-neon-green shadow-[0_0_8px_rgba(93,217,163,0.6)]" />
          {deltaStatus}
        </span>
      </div>

      <div className="flex-1 min-h-[180px]">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === "area" ? (
            <AreaChart data={chartData} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="hero-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#e89558" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#e89558" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#55555e", fontSize: 10, letterSpacing: "0.08em" }} dy={8} />
              <Tooltip
                cursor={{ stroke: "rgba(255,255,255,0.16)", strokeWidth: 1, strokeDasharray: "3 3" }}
                contentStyle={{ background: "#1a1a20", border: "1px solid rgba(232,149,88,0.4)", borderRadius: 6, fontSize: 11, padding: "6px 10px", color: "#f2f2f5", fontFamily: "var(--font-geist-mono), monospace", boxShadow: "0 6px 16px rgba(0,0,0,0.4)" }}
                formatter={(value, name) => [`$${Number(value).toFixed(2)}`, name === "thisYear" ? "This" : "Last"]}
              />
              <Area type="monotone" dataKey="lastYear" stroke="rgba(255,255,255,0.35)" strokeWidth={1.5} fill="none" dot={false} strokeDasharray="3 3" />
              <Area type="monotone" dataKey="thisYear" stroke="#e89558" strokeWidth={2.5} fill="url(#hero-fill)" dot={false} activeDot={{ r: 5, fill: "#e89558", stroke: "#0b0b0f", strokeWidth: 2 }} />
            </AreaChart>
          ) : (
            <BarChart data={chartData} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="hero-bar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#e89558" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="#c97538" stopOpacity={0.7} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#55555e", fontSize: 10 }} dy={8} />
              <Tooltip
                cursor={{ fill: "rgba(232,149,88,0.06)" }}
                contentStyle={{ background: "#1a1a20", border: "1px solid rgba(232,149,88,0.4)", borderRadius: 6, fontSize: 11, padding: "6px 10px", color: "#f2f2f5", fontFamily: "var(--font-geist-mono), monospace" }}
                formatter={(value) => [`$${Number(value).toFixed(2)}`, "PnL"]}
              />
              <Bar dataKey="thisYear" fill="url(#hero-bar)" radius={[6, 6, 0, 0]} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      <div className="flex items-center gap-4 mt-3 text-[11px] text-text-secondary">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-accent" />
          This {period}
        </span>
        {chartType === "area" && (
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-white/35" />
            Previous
          </span>
        )}
      </div>
    </motion.section>
  );
}
