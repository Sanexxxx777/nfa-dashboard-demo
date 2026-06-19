"use client";

import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import clsx from "clsx";

interface MetricCardProps {
  title: string;
  value: string;
  subtitle?: string;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  icon?: React.ReactNode;
  color?: "green" | "red" | "cyan" | "accent" | "amber" | "purple";
  delay?: number;
}

const iconBg: Record<string, string> = {
  green: "from-neon-green/15 to-neon-green/5",
  red: "from-neon-red/15 to-neon-red/5",
  cyan: "from-neon-cyan/15 to-neon-cyan/5",
  accent: "from-accent/20 to-accent-dark/5",
  amber: "from-neon-amber/15 to-neon-amber/5",
  purple: "from-neon-purple/15 to-neon-purple/5",
};

const valueColor: Record<string, string> = {
  green: "text-neon-green",
  red: "text-neon-red",
  cyan: "text-neon-cyan",
  accent: "text-accent",
  amber: "text-neon-amber",
  purple: "text-neon-purple",
};

export default function MetricCard({
  title, value, subtitle, trend, trendValue, icon, color = "accent", delay = 0,
}: MetricCardProps) {
  const TrendIcon = trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, delay, ease: [0.4, 0, 0.2, 1] }}
      className="glass gradient-border rounded-2xl p-5 hover:bg-bg-surface-hover transition-all duration-300 group"
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs text-text-secondary uppercase tracking-wider font-medium">{title}</span>
        {icon && (
          <div className={clsx("w-8 h-8 rounded-lg bg-gradient-to-br flex items-center justify-center", iconBg[color])}>
            <div className={valueColor[color]}>{icon}</div>
          </div>
        )}
      </div>
      <div className={clsx("text-2xl font-bold mb-1 font-mono tracking-tight", valueColor[color])}>
        {value}
      </div>
      <div className="flex items-center gap-2">
        {subtitle && <span className="text-xs text-text-secondary">{subtitle}</span>}
        {trend && trendValue && (
          <span className={clsx(
            "flex items-center gap-1 text-xs font-medium",
            trend === "up" ? "text-neon-green" : trend === "down" ? "text-neon-red" : "text-text-secondary"
          )}>
            <TrendIcon size={12} />
            {trendValue}
          </span>
        )}
      </div>
    </motion.div>
  );
}
