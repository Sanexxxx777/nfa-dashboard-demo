"use client";

import { motion } from "framer-motion";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";

interface StorageDonutProps {
  title?: string;
  /** % всего диска занято */
  usedPercent: number;
  /** % диска под файлы пользователя (часть usedPercent) */
  yourFilesPercent: number;
  /** % диска под системные файлы (часть usedPercent) */
  systemPercent: number;
  period?: string;
}

export default function StorageDonut({
  title = "Server Storage",
  usedPercent,
  yourFilesPercent,
  systemPercent,
  period = "Monthly",
}: StorageDonutProps) {
  const used = Math.max(0, Math.min(100, usedPercent));
  const yours = Math.max(0, Math.min(used, yourFilesPercent));
  const system = Math.max(0, Math.min(used - yours, systemPercent));
  const free = Math.max(0, 100 - used);

  // Stacked: yours + system + free = 100
  const data = [
    { name: "yours", value: yours },
    { name: "system", value: system },
    { name: "free", value: free },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.54, duration: 0.5 }}
      className="nfa-panel p-5 flex flex-col"
    >
      <div className="flex items-start justify-between mb-2">
        <h3
          className="text-base font-medium text-text-primary"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          {title}
        </h3>
        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-bg-surface border border-border text-[10px] text-text-secondary">
          {period}
        </span>
      </div>
      <div className="relative flex-1 flex items-center justify-center min-h-[140px]">
        <ResponsiveContainer width="100%" height={140}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={42}
              outerRadius={58}
              paddingAngle={2}
              dataKey="value"
              startAngle={90}
              endAngle={-270}
              stroke="none"
            >
              <Cell fill="#e89558" />
              <Cell fill="#c97538" />
              <Cell fill="rgba(255,255,255,0.10)" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <div
              className="text-[28px] font-bold text-text-primary leading-none tabular-nums"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              {used}
              <span className="text-sm text-text-secondary">%</span>
            </div>
            <div className="text-[9px] uppercase tracking-[0.12em] text-text-muted mt-0.5">USED</div>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between mt-2 text-[11px]">
        <div className="flex items-center gap-1.5">
          <span aria-hidden className="w-1.5 h-1.5 rounded-full" style={{ background: "#e89558" }} />
          <span className="text-text-secondary">Your files</span>
          <span className="text-text-primary tabular-nums">
            {yours}<span className="text-text-muted">/{used}%</span>
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            aria-hidden
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: "#c97538" }}
          />
          <span className="text-text-secondary">System</span>
          <span className="text-text-primary tabular-nums">
            {system}<span className="text-text-muted">/{used}%</span>
          </span>
        </div>
      </div>
    </motion.div>
  );
}
