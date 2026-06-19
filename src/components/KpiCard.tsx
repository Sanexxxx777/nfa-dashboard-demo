"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import clsx from "clsx";

interface KpiCardProps {
  icon: ReactNode;
  label: string;
  value: string;
  variant?: "default" | "hero";
  delay?: number;
}

export default function KpiCard({ icon, label, value, variant = "default", delay = 0 }: KpiCardProps) {
  const isHero = variant === "hero";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      className={clsx(
        "nfa-panel nfa-panel-interactive flex items-center gap-3",
        isHero ? "px-5 py-4" : "px-4 py-[14px]",
        isHero && "nfa-panel-hero"
      )}
      style={{ borderRadius: 10 }}
    >
      <div
        aria-hidden
        className={clsx(
          "rounded-lg grid place-items-center shrink-0",
          isHero ? "w-[40px] h-[40px]" : "w-[34px] h-[34px]",
          isHero
            ? "border-transparent"
            : "text-accent border border-border bg-bg-elevated/50"
        )}
        style={
          isHero
            ? {
                background: "linear-gradient(135deg, var(--product-accent), var(--product-accent-active))",
                color: "var(--fg-on-accent)",
              }
            : undefined
        }
      >
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[10px] uppercase tracking-[0.06em] font-medium text-text-secondary mb-0.5 whitespace-nowrap">
          {label}
        </div>
        <div
          className={clsx(
            "text-text-primary tabular-nums leading-[1]",
            isHero
              ? "text-[28px] font-semibold tracking-[-0.02em]"
              : "text-[15px] font-bold tracking-[-0.01em]"
          )}
          style={{
            fontFamily: isHero
              ? "var(--font-serif)"
              : "var(--font-mono)",
            fontFeatureSettings: '"tnum" 1, "ss01" 1',
          }}
        >
          {value}
        </div>
      </div>
    </motion.div>
  );
}
