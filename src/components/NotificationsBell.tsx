"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell } from "lucide-react";
import { useFetch } from "@/lib/hooks";

interface PriceAlert {
  id: string;
  symbol: string;
  targetPrice: number;
  direction: "above" | "below" | "cross";
  enabled: boolean;
  triggered: boolean;
  lastTriggered?: string;
  currentPrice?: number;
  note?: string;
}

interface NotificationsBellProps {
  /** Override count if you want to drive it from outside; otherwise count is derived from /api/alerts */
  count?: number;
}

export default function NotificationsBell({ count: overrideCount }: NotificationsBellProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  const { data: alerts } = useFetch<PriceAlert[]>("/api/alerts", 30000);

  const items = useMemo(() => {
    if (!alerts) return [];
    return alerts
      .filter((a) => a.triggered)
      .sort((a, b) => (b.lastTriggered ?? "").localeCompare(a.lastTriggered ?? ""))
      .slice(0, 8);
  }, [alerts]);

  const count = overrideCount ?? items.length;

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const formatTime = (ts?: string) => {
    if (!ts) return "—";
    const ago = Date.now() - new Date(ts).getTime();
    const mins = Math.round(ago / 60000);
    if (mins < 1) return "now";
    if (mins < 60) return `${mins}m`;
    const hrs = Math.round(mins / 60);
    if (hrs < 24) return `${hrs}h`;
    return `${Math.round(hrs / 24)}d`;
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={count > 0 ? `Notifications, ${count} unread` : "Notifications"}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
        className="relative inline-flex items-center gap-2 px-3 h-9 rounded-lg bg-bg-elevated border border-border text-text-secondary hover:text-text-primary hover:border-border-active transition-colors text-[12px] font-mono tabular-nums"
      >
        <Bell size={13} aria-hidden />
        {count > 0 && <span className="font-semibold">{count}</span>}
        {count > 0 && (
          <span
            aria-hidden
            className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full"
            style={{ background: "#e87171", boxShadow: "0 0 6px rgba(232, 113, 113, 0.6)" }}
          />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
            className="absolute right-0 top-[calc(100%+10px)] w-80 rounded-xl border border-white/15 overflow-hidden z-[200]"
            style={{
              background: "var(--bg-elevated)",
              backgroundImage: "linear-gradient(180deg, rgba(255,255,255,0.04), transparent 60%)",
              boxShadow: "0 20px 40px -12px rgba(0,0,0,0.7), 0 2px 8px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)",
            }}
          >
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
              <span className="text-sm font-medium text-text-primary">Notifications</span>
              <span className="text-[10px] uppercase tracking-[0.12em] text-text-muted">
                {count > 0 ? `${count} new` : "all caught up"}
              </span>
            </div>
            {items.length === 0 ? (
              <div className="px-4 py-6 text-center">
                <Bell size={20} className="mx-auto text-text-muted mb-2" aria-hidden />
                <p className="text-xs text-text-muted">No triggered alerts</p>
              </div>
            ) : (
              <ul className="max-h-80 overflow-y-auto">
                {items.map((n) => (
                  <li key={n.id} className="px-4 py-3 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-text-primary truncate font-mono">
                          ${n.symbol} {n.direction} ${n.targetPrice.toFixed(2)}
                        </div>
                        {n.note && (
                          <div className="text-[12px] text-text-secondary mt-0.5 leading-snug">{n.note}</div>
                        )}
                        {n.currentPrice !== undefined && (
                          <div className="text-[11px] text-text-muted mt-0.5 font-mono">
                            now ${n.currentPrice.toFixed(2)}
                          </div>
                        )}
                      </div>
                      <span className="text-[10px] text-text-muted shrink-0 font-mono">{formatTime(n.lastTriggered)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
