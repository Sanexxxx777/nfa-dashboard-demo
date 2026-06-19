"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import { utilizationColor, colorVar, colorVarLight, colorVarGlow, type SemanticColor } from "@/lib/thresholds";

interface ProgressBarProps {
  value: number;
  max: number;
  /** Override semantic color. Если не задан — рассчитается через utilizationColor (≥90 danger, ≥75 warning, ≥50 info, иначе success). */
  color?: SemanticColor;
  size?: "sm" | "md";
  showLabel?: boolean;
  label?: string;
  delay?: number;
}

export default function ProgressBar({
  value,
  max,
  color,
  size = "md",
  showLabel = true,
  label,
  delay = 0,
}: ProgressBarProps) {
  const pct = Math.min((value / max) * 100, 100);
  const semantic = color ?? utilizationColor(pct);
  const fillColor = colorVar[semantic];
  const lightColor = colorVarLight[semantic];
  const glowColor = colorVarGlow[semantic];

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between text-xs mb-2">
          <span className="text-text-secondary">{label}</span>
          <span className="text-text-primary font-mono">
            {value.toLocaleString()} / {max.toLocaleString()}
          </span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "progress"}
        className={clsx(
          "w-full rounded-full overflow-hidden",
          size === "sm" ? "h-1.5" : "h-2"
        )}
        style={{ background: "rgba(255, 255, 255, 0.08)" }}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, delay, ease: [0.4, 0, 0.2, 1] }}
          className="h-full rounded-full"
          style={{
            background: `linear-gradient(90deg, ${fillColor}, ${lightColor})`,
            boxShadow: `0 0 8px ${glowColor}`,
          }}
        />
      </div>
    </div>
  );
}
