"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  Plus,
  Trash2,
  RotateCcw,
  TrendingUp,
  TrendingDown,
  ArrowUpDown,
  RefreshCw,
  Loader2,
  Power,
  X,
  Check,
} from "lucide-react";
import StatusDot from "../StatusDot";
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
  createdAt: string;
  note?: string;
}

const DIRECTION_ICONS = {
  above: TrendingUp,
  below: TrendingDown,
  cross: ArrowUpDown,
};

const DIRECTION_LABELS = {
  above: "Goes above",
  below: "Goes below",
  cross: "Crosses",
};

const POPULAR_SYMBOLS = [
  { symbol: "CL", label: "Oil WTI" },
  { symbol: "GC", label: "Gold" },
  { symbol: "BTC", label: "Bitcoin" },
  { symbol: "ETH", label: "Ethereum" },
  { symbol: "ES", label: "S&P 500" },
  { symbol: "NQ", label: "Nasdaq" },
  { symbol: "SOL", label: "Solana" },
  { symbol: "SI", label: "Silver" },
];

export default function AlertsTab() {
  const { data: alerts, loading, refetch } = useFetch<PriceAlert[]>("/api/alerts", 15000);
  const [showForm, setShowForm] = useState(false);
  const [symbol, setSymbol] = useState("");
  const [targetPrice, setTargetPrice] = useState("");
  const [direction, setDirection] = useState<"above" | "below" | "cross">("above");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const activeAlerts = useMemo(() => alerts?.filter(a => a.enabled && !a.triggered) ?? [], [alerts]);
  const triggeredAlerts = useMemo(() => alerts?.filter(a => a.triggered) ?? [], [alerts]);

  async function createAlert() {
    if (!symbol || !targetPrice) return;
    setSubmitting(true);
    try {
      await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol, targetPrice: Number(targetPrice), direction, note: note || undefined }),
      });
      setSymbol("");
      setTargetPrice("");
      setNote("");
      setShowForm(false);
      refetch();
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleAlert(id: string, enabled: boolean) {
    await fetch("/api/alerts", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, enabled }),
    });
    refetch();
  }

  async function resetAlert(id: string) {
    await fetch("/api/alerts", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, triggered: false }),
    });
    refetch();
  }

  async function deleteAlert(id: string) {
    await fetch("/api/alerts", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    refetch();
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Price Alerts</h1>
          <p className="text-sm text-text-secondary mt-1">
            Stocks, commodities & crypto — Telegram notifications
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={refetch}
            className="flex items-center gap-2 px-3 py-1.5 glass rounded-lg text-xs text-text-secondary hover:text-text-primary transition-colors"
          >
            {loading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
          </button>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2 bg-accent/15 text-accent border border-accent/20 rounded-xl text-sm hover:bg-accent/25 transition-all"
          >
            {showForm ? <X size={14} /> : <Plus size={14} />}
            {showForm ? "Cancel" : "New Alert"}
          </button>
        </div>
      </div>

      {/* Create alert form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="glass gradient-border rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-semibold text-text-primary">Create Alert</h3>

              {/* Quick symbol buttons */}
              <div className="flex flex-wrap gap-1.5">
                {POPULAR_SYMBOLS.map((s) => (
                  <button
                    key={s.symbol}
                    onClick={() => setSymbol(s.symbol)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all ${
                      symbol === s.symbol
                        ? "bg-accent/20 text-accent border border-accent/30"
                        : "bg-bg-elevated/50 text-text-secondary hover:text-text-primary border border-transparent"
                    }`}
                  >
                    {s.symbol}
                    <span className="text-text-muted ml-1">{s.label}</span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div>
                  <label htmlFor="alert-symbol" className="text-[10px] text-text-muted uppercase tracking-wider block mb-1">Symbol</label>
                  <input
                    id="alert-symbol"
                    type="text"
                    value={symbol}
                    onChange={(e) => setSymbol(e.target.value)}
                    placeholder="CL, BTC, AAPL..."
                    autoComplete="off"
                    className="w-full px-3 py-2 bg-bg-elevated/50 border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:border-accent/40 focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="alert-price" className="text-[10px] text-text-muted uppercase tracking-wider block mb-1">Target Price</label>
                  <input
                    id="alert-price"
                    type="number"
                    inputMode="decimal"
                    value={targetPrice}
                    onChange={(e) => setTargetPrice(e.target.value)}
                    placeholder="83.00"
                    step="0.01"
                    className="w-full px-3 py-2 bg-bg-elevated/50 border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:border-accent/40 focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <span id="alert-condition-label" className="text-[10px] text-text-muted uppercase tracking-wider block mb-1">Condition</span>
                  <div role="radiogroup" aria-labelledby="alert-condition-label" className="flex gap-1">
                    {(["above", "below", "cross"] as const).map((d) => {
                      const Icon = DIRECTION_ICONS[d];
                      const checked = direction === d;
                      return (
                        <button
                          key={d}
                          type="button"
                          role="radio"
                          aria-checked={checked}
                          onClick={() => setDirection(d)}
                          className={`flex-1 flex items-center justify-center gap-1 px-2 py-2 rounded-lg text-xs transition-all ${
                            checked
                              ? "bg-accent/20 text-accent border border-accent/30"
                              : "bg-bg-elevated/50 text-text-muted border border-transparent hover:text-text-secondary"
                          }`}
                        >
                          <Icon size={12} aria-hidden />
                          {d === "above" ? "Above" : d === "below" ? "Below" : "Cross"}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label htmlFor="alert-note" className="text-[10px] text-text-muted uppercase tracking-wider block mb-1">Note (optional)</label>
                  <input
                    id="alert-note"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Support level..."
                    className="w-full px-3 py-2 bg-bg-elevated/50 border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:border-accent/40 focus:outline-none"
                  />
                </div>
              </div>

              <button
                onClick={createAlert}
                disabled={!symbol || !targetPrice || submitting}
                className="flex items-center gap-2 px-4 py-2 bg-accent text-bg-primary rounded-xl text-sm font-medium hover:bg-accent-light transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {submitting ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                Create Alert
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active alerts */}
      <div className="space-y-2">
        <h2 className="text-xs text-text-muted uppercase tracking-wider flex items-center gap-2">
          <Bell size={12} />
          Active ({activeAlerts.length})
        </h2>

        {loading && !alerts ? (
          <div className="flex items-center justify-center h-32">
            <Loader2 size={24} className="animate-spin text-accent" />
          </div>
        ) : activeAlerts.length === 0 ? (
          <div className="glass rounded-2xl p-8 text-center">
            <Bell size={32} className="mx-auto text-text-muted mb-3" />
            <p className="text-sm text-text-secondary">No active alerts</p>
            <p className="text-xs text-text-muted mt-1">Create one to get Telegram notifications on price crosses</p>
          </div>
        ) : (
          <div className="space-y-2">
            {activeAlerts.map((alert, i) => (
              <AlertRow key={alert.id} alert={alert} index={i} onToggle={toggleAlert} onDelete={deleteAlert} onReset={resetAlert} />
            ))}
          </div>
        )}
      </div>

      {/* Triggered alerts */}
      {triggeredAlerts.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-xs text-text-muted uppercase tracking-wider flex items-center gap-2">
            <Check size={12} />
            Triggered ({triggeredAlerts.length})
          </h2>
          <div className="space-y-2">
            {triggeredAlerts.map((alert, i) => (
              <AlertRow key={alert.id} alert={alert} index={i} onToggle={toggleAlert} onDelete={deleteAlert} onReset={resetAlert} />
            ))}
          </div>
        </div>
      )}

      {/* Disabled alerts */}
      {alerts && alerts.filter(a => !a.enabled && !a.triggered).length > 0 && (
        <div className="space-y-2">
          <h2 className="text-xs text-text-muted uppercase tracking-wider">
            Disabled ({alerts.filter(a => !a.enabled && !a.triggered).length})
          </h2>
          <div className="space-y-2 opacity-50">
            {alerts.filter(a => !a.enabled && !a.triggered).map((alert, i) => (
              <AlertRow key={alert.id} alert={alert} index={i} onToggle={toggleAlert} onDelete={deleteAlert} onReset={resetAlert} />
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

function AlertRow({
  alert,
  index,
  onToggle,
  onDelete,
  onReset,
}: {
  alert: PriceAlert;
  index: number;
  onToggle: (id: string, enabled: boolean) => void;
  onDelete: (id: string) => void;
  onReset: (id: string) => void;
}) {
  const Icon = DIRECTION_ICONS[alert.direction];
  const priceDiff = alert.currentPrice
    ? ((alert.currentPrice - alert.targetPrice) / alert.targetPrice * 100).toFixed(2)
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04 }}
      className="glass gradient-border rounded-xl px-4 py-3 flex items-center gap-4 hover:bg-bg-surface-hover/30 transition-all group"
    >
      <StatusDot
        status={alert.triggered ? "warning" : alert.enabled ? "online" : "offline"}
        pulse={alert.enabled && !alert.triggered}
      />

      <div className="flex items-center gap-2 min-w-[80px]">
        <span className="text-sm font-bold font-mono text-text-primary">${alert.symbol}</span>
        <Icon size={14} className={alert.triggered ? "text-neon-amber" : "text-text-muted"} />
      </div>

      <div className="flex items-center gap-3 flex-1">
        <div>
          <span className="text-xs text-text-muted">{DIRECTION_LABELS[alert.direction]}</span>
          <span className="text-sm font-mono font-medium text-accent ml-2">${alert.targetPrice.toFixed(2)}</span>
        </div>
        {alert.currentPrice !== undefined && (
          <div className="text-xs font-mono">
            <span className="text-text-muted">Now: </span>
            <span className="text-text-primary">${alert.currentPrice.toFixed(2)}</span>
            {priceDiff && (
              <span className={`ml-1 ${Number(priceDiff) >= 0 ? "text-neon-green" : "text-neon-red"}`}>
                ({Number(priceDiff) >= 0 ? "+" : ""}{priceDiff}%)
              </span>
            )}
          </div>
        )}
        {alert.note && (
          <span className="text-[10px] text-text-muted hidden md:inline">{alert.note}</span>
        )}
      </div>

      {alert.triggered && alert.lastTriggered && (
        <span className="text-[10px] text-neon-amber font-mono">
          triggered {new Date(alert.lastTriggered).toLocaleString()}
        </span>
      )}

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {alert.triggered && (
          <button onClick={() => onReset(alert.id)} className="p-1.5 rounded-lg hover:bg-bg-elevated text-text-muted hover:text-neon-green transition-colors" title="Reset">
            <RotateCcw size={14} />
          </button>
        )}
        <button
          onClick={() => onToggle(alert.id, !alert.enabled)}
          className={`p-1.5 rounded-lg hover:bg-bg-elevated transition-colors ${alert.enabled ? "text-neon-green hover:text-neon-amber" : "text-text-muted hover:text-neon-green"}`}
          title={alert.enabled ? "Disable" : "Enable"}
        >
          <Power size={14} />
        </button>
        <button onClick={() => onDelete(alert.id)} className="p-1.5 rounded-lg hover:bg-bg-elevated text-text-muted hover:text-neon-red transition-colors" title="Delete">
          <Trash2 size={14} />
        </button>
      </div>
    </motion.div>
  );
}
