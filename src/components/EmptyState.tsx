"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import clsx from "clsx";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  size?: "sm" | "md";
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
  size = "md",
}: EmptyStateProps) {
  const isSm = size === "sm";
  return (
    <div
      role="status"
      className={clsx(
        "nfa-panel flex flex-col items-center justify-center text-center",
        isSm ? "p-6" : "p-10",
        className
      )}
    >
      {Icon && (
        <div
          aria-hidden
          className={clsx(
            "rounded-full grid place-items-center mb-3",
            isSm ? "w-10 h-10" : "w-14 h-14"
          )}
          style={{
            background: "var(--product-accent-soft)",
            color: "var(--product-accent)",
          }}
        >
          <Icon size={isSm ? 18 : 24} />
        </div>
      )}
      <h3 className={clsx("font-semibold text-text-primary", isSm ? "text-sm" : "text-base")}>
        {title}
      </h3>
      {description && (
        <p className={clsx("text-text-muted mt-1.5 max-w-sm", isSm ? "text-xs" : "text-sm")}>
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
