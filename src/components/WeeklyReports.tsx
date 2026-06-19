"use client";

import { motion } from "framer-motion";
import clsx from "clsx";

export interface Report {
  name: string;
  status: "active" | "stale" | "offline" | "paper";
  trades: number;
  pnl: number;
  lastTrade: string;
  mode?: "live" | "dry_run";
}

const STATUS_LABEL: Record<Report["status"], string> = {
  active: "Active",
  stale: "Stale",
  offline: "Offline",
  paper: "Paper",
};

const STATUS_CLS: Record<Report["status"], string> = {
  active: "bg-neon-green/10 border-neon-green/30 text-neon-green",
  stale: "bg-accent/10 border-accent/30 text-accent",
  offline: "bg-neon-red/10 border-neon-red/30 text-neon-red",
  paper: "bg-neon-cyan/10 border-neon-cyan/30 text-neon-cyan",
};

interface WeeklyReportsProps {
  title?: string;
  reports: Report[];
}

export default function WeeklyReports({ title = "Recent Trades", reports }: WeeklyReportsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6, duration: 0.5 }}
      className="nfa-panel p-6"
    >
      <div className="flex items-center justify-between mb-5">
        <h2
          className="text-[18px] font-semibold text-text-primary m-0"
          style={{ fontFamily: "Playfair Display, Georgia, serif" }}
        >
          {title}
        </h2>
        <div className="text-[11px] text-text-muted font-mono">
          {reports.length} bots
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/10">
              {["Bot", "Status", "Trades", "PnL", "Last"].map((h, i) => (
                <th
                  key={h}
                  className={clsx(
                    "text-[10px] uppercase tracking-[0.12em] font-medium text-text-secondary py-3 px-3",
                    i === 0 ? "text-left first:pl-0" : "text-right",
                    i === 4 && "last:pr-0"
                  )}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {reports.map((r, i) => {
              const pnlColor = r.pnl > 0 ? "text-neon-green" : r.pnl < 0 ? "text-neon-red" : "text-text-secondary";
              return (
                <motion.tr
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.66 + i * 0.04 }}
                  className="border-b border-white/5 last:border-0 hover:bg-white/[0.03] transition-colors"
                >
                  <td className="py-3.5 px-3 first:pl-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-text-primary font-medium">{r.name}</span>
                      {r.mode === "dry_run" && (
                        <span className="text-[9px] uppercase tracking-wider text-neon-cyan font-mono">paper</span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-3 text-right">
                    <span
                      className={clsx(
                        "inline-block px-2.5 py-0.5 rounded-md text-[10px] font-medium border uppercase tracking-wider",
                        STATUS_CLS[r.status]
                      )}
                    >
                      {STATUS_LABEL[r.status]}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-right text-sm text-text-secondary tabular-nums font-mono">
                    {r.trades.toLocaleString()}
                  </td>
                  <td className={clsx("py-3.5 px-3 text-right text-sm tabular-nums font-mono font-semibold", pnlColor)}>
                    {r.pnl > 0 ? "+" : ""}${r.pnl.toFixed(2)}
                  </td>
                  <td className="py-3.5 px-3 last:pr-0 text-right text-sm text-text-muted tabular-nums font-mono">
                    {r.lastTrade}
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
