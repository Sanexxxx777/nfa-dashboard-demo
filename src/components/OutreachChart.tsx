"use client";

import { motion } from "framer-motion";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";

export interface DailyPoint {
  day: string;         // "22 Apr" or "Mon"
  trades: number;      // trades count
  pnl?: number;        // realised pnl for the day
}

interface OutreachChartProps {
  title?: string;
  subtitle?: string;
  delta?: string;
  data: DailyPoint[];
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: DailyPoint }>;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  const pnlColor = d.pnl == null ? "#8a8a94" : d.pnl >= 0 ? "#5dd9a3" : "#e87171";
  return (
    <div
      className="rounded-md px-3 py-2 text-[11px]"
      style={{
        background: "#1a1a20",
        border: "1px solid rgba(232,149,88,0.4)",
        boxShadow: "0 6px 16px rgba(0,0,0,0.5)",
        fontFamily: "var(--font-geist-mono), monospace",
        color: "#f2f2f5",
        minWidth: 140,
      }}
    >
      <div className="text-text-secondary mb-1 text-[10px] uppercase tracking-wider">
        {d.day}
      </div>
      <div className="flex justify-between gap-3">
        <span className="text-text-muted">Trades</span>
        <span className="tabular-nums">{d.trades.toLocaleString()}</span>
      </div>
      {d.pnl != null && (
        <div className="flex justify-between gap-3 mt-0.5">
          <span className="text-text-muted">PnL</span>
          <span className="tabular-nums" style={{ color: pnlColor }}>
            {d.pnl >= 0 ? "+" : ""}${d.pnl.toFixed(2)}
          </span>
        </div>
      )}
    </div>
  );
}

export default function OutreachChart({
  title = "Daily Trades",
  subtitle,
  delta,
  data,
}: OutreachChartProps) {
  const total = data.reduce((s, d) => s + d.trades, 0);
  const totalPnl = data.reduce((s, d) => s + (d.pnl ?? 0), 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.48, duration: 0.5 }}
      className="nfa-panel p-5 flex flex-col"
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <h3
            className="text-[16px] font-semibold text-text-primary leading-tight m-0"
            style={{ fontFamily: "Playfair Display, Georgia, serif" }}
          >
            {title}
          </h3>
          <p className="text-[11px] text-text-secondary mt-0.5">
            {subtitle ?? `${total.toLocaleString()} trades · ${totalPnl >= 0 ? "+" : ""}$${totalPnl.toFixed(0)} PnL`}
          </p>
        </div>
        {delta && (
          <span className="text-xs font-semibold text-neon-green tabular-nums font-mono">
            {delta}
          </span>
        )}
      </div>
      <div className="flex-1 min-h-[130px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 6, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="outreach-bar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e89558" stopOpacity={0.95} />
                <stop offset="100%" stopColor="#c97538" stopOpacity={0.55} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#55555e", fontSize: 10 }}
              dy={6}
              interval={0}
            />
            <Tooltip cursor={{ fill: "rgba(232,149,88,0.06)" }} content={<CustomTooltip />} />
            <Bar dataKey="trades" fill="url(#outreach-bar)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
