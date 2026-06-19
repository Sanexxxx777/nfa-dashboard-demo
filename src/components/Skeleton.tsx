"use client";

import clsx from "clsx";
import type { CSSProperties } from "react";

interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  rounded?: "sm" | "md" | "lg" | "xl" | "full";
  className?: string;
  style?: CSSProperties;
}

const radiusMap = {
  sm: "rounded",
  md: "rounded-lg",
  lg: "rounded-xl",
  xl: "rounded-2xl",
  full: "rounded-full",
} as const;

export default function Skeleton({
  width,
  height = 16,
  rounded = "md",
  className,
  style,
}: SkeletonProps) {
  return (
    <span
      aria-busy="true"
      aria-live="polite"
      role="status"
      className={clsx("nfa-skeleton block", radiusMap[rounded], className)}
      style={{ width, height, ...style }}
    >
      <span className="sr-only">Loading…</span>
    </span>
  );
}

export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={clsx("flex flex-col gap-2", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          height={12}
          width={i === lines - 1 ? "60%" : "100%"}
        />
      ))}
    </div>
  );
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={clsx("nfa-panel p-5 flex flex-col gap-4", className)}>
      <div className="flex items-center gap-3">
        <Skeleton width={34} height={34} rounded="md" />
        <div className="flex-1">
          <Skeleton width="55%" height={10} className="mb-2" />
          <Skeleton width="35%" height={20} />
        </div>
      </div>
      <SkeletonText lines={2} />
    </div>
  );
}
