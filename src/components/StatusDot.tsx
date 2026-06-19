"use client";

import clsx from "clsx";

interface StatusDotProps {
  status: "online" | "warning" | "error" | "offline" | "stopped";
  label?: string;
  pulse?: boolean;
}

const colors: Record<string, string> = {
  online: "bg-neon-green",
  warning: "bg-neon-amber",
  error: "bg-neon-red",
  offline: "bg-text-muted",
  stopped: "bg-text-muted",
};

export default function StatusDot({ status, label, pulse = true }: StatusDotProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="relative flex h-2 w-2">
        {pulse && (status === "online" || status === "warning") && (
          <span className={clsx(
            "absolute inline-flex h-full w-full rounded-full opacity-40 animate-ping",
            colors[status]
          )} />
        )}
        <span className={clsx("relative inline-flex rounded-full h-2 w-2", colors[status])} />
      </span>
      {label && (
        <span className="text-xs text-text-secondary capitalize">{label}</span>
      )}
    </div>
  );
}
