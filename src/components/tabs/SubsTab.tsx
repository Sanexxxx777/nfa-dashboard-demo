"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles, DollarSign, CalendarClock, CheckSquare, Plus, Pencil,
  Trash2, X, Check, ExternalLink, Loader2, AlertTriangle,
} from "lucide-react";
import MetricCard from "../MetricCard";
import clsx from "clsx";

type SubCycle = "weekly" | "monthly" | "annual";
type SubStatus = "active" | "trial" | "cancelled" | "paused";

interface Subscription {
  id: string;
  service: string;
  plan?: string;
  priceUsd: number;
  cycle: SubCycle;
  lastPaid: string;
  nextRenewal?: string;
  status: SubStatus;
  account?: string;
  note?: string;
  url?: string;
  effectiveRenewal: string;
  daysUntilRenewal: number;
  monthlyEqUsd: number;
}

interface SubsResponse {
  items: Subscription[];
  summary: {
    monthlyUsd: number;
    yearlyUsd: number;
    activeCount: number;
    totalCount: number;
    upcoming: { id: string; service: string; days: number; date: string; priceUsd: number }[];
  };
}

const STATUS_COLORS: Record<SubStatus, string> = {
  active: "text-neon-green bg-neon-green/10",
  trial: "text-neon-cyan bg-neon-cyan/10",
  cancelled: "text-text-muted bg-text-muted/10",
  paused: "text-neon-amber bg-neon-amber/10",
};

const CYCLE_LABEL: Record<SubCycle, string> = {
  weekly: "weekly",
  monthly: "monthly",
  annual: "annual",
};

const EMPTY: Omit<Subscription, "id" | "effectiveRenewal" | "daysUntilRenewal" | "monthlyEqUsd"> = {
  service: "",
  plan: "",
  priceUsd: 0,
  cycle: "monthly",
  lastPaid: new Date().toISOString().slice(0, 10),
  nextRenewal: "",
  status: "active",
  account: "",
  note: "",
  url: "",
};

interface FormData {
  service: string;
  plan: string;
  priceUsd: string;
  cycle: SubCycle;
  lastPaid: string;
  nextRenewal: string;
  status: SubStatus;
  account: string;
  note: string;
  url: string;
}

function emptyForm(): FormData {
  return {
    service: "",
    plan: "",
    priceUsd: "",
    cycle: "monthly",
    lastPaid: new Date().toISOString().slice(0, 10),
    nextRenewal: "",
    status: "active",
    account: "",
    note: "",
    url: "",
  };
}

function formFromSub(s: Subscription): FormData {
  return {
    service: s.service,
    plan: s.plan ?? "",
    priceUsd: String(s.priceUsd),
    cycle: s.cycle,
    lastPaid: s.lastPaid,
    nextRenewal: s.nextRenewal ?? "",
    status: s.status,
    account: s.account ?? "",
    note: s.note ?? "",
    url: s.url ?? "",
  };
}

export default function SubsTab() {
  const [data, setData] = useState<SubsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FormData>(emptyForm());
  const [statusFilter, setStatusFilter] = useState<"all" | SubStatus>("all");

  const reload = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/subs");
      if (!res.ok) throw new Error(`load failed: ${res.status}`);
      setData(await res.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : "load failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const submit = async () => {
    setError(null);
    const price = parseFloat(form.priceUsd);
    if (!form.service.trim()) { setError("service required"); return; }
    if (!Number.isFinite(price) || price <= 0) { setError("price must be > 0"); return; }
    setSaving(true);
    try {
      const payload = {
        ...(editId ? { id: editId } : {}),
        service: form.service.trim(),
        plan: form.plan.trim() || undefined,
        priceUsd: price,
        cycle: form.cycle,
        lastPaid: form.lastPaid,
        nextRenewal: form.nextRenewal || undefined,
        status: form.status,
        account: form.account.trim() || undefined,
        note: form.note.trim() || undefined,
        url: form.url.trim() || undefined,
      };
      const res = await fetch("/api/subs", {
        method: editId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `save failed: ${res.status}`);
      }
      setShowForm(false);
      setEditId(null);
      setForm(emptyForm());
      await reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "save failed");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (s: Subscription) => {
    setEditId(s.id);
    setForm(formFromSub(s));
    setShowForm(true);
    setError(null);
  };

  const startAdd = () => {
    setEditId(null);
    setForm(emptyForm());
    setShowForm(true);
    setError(null);
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this subscription?")) return;
    setSaving(true);
    try {
      await fetch("/api/subs", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      await reload();
    } finally {
      setSaving(false);
    }
  };

  const items = data?.items ?? [];
  const filtered = useMemo(() => {
    const list = statusFilter === "all" ? items : items.filter((s) => s.status === statusFilter);
    return [...list].sort((a, b) => {
      if (a.status === "cancelled" && b.status !== "cancelled") return 1;
      if (b.status === "cancelled" && a.status !== "cancelled") return -1;
      return a.daysUntilRenewal - b.daysUntilRenewal;
    });
  }, [items, statusFilter]);

  const summary = data?.summary;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">AI Subscriptions</h1>
          <p className="text-sm text-text-secondary mt-1">Подписки на AI-сервисы — расходы и предстоящие списания</p>
        </div>
        <div className="flex items-center gap-3">
          {(loading || saving) && <Loader2 size={14} className="text-text-muted animate-spin" />}
          <button
            onClick={startAdd}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-accent/15 text-accent hover:bg-accent/25 transition-all text-xs font-medium border border-accent/20"
          >
            <Plus size={14} /> Добавить
          </button>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          title="Monthly burn"
          value={`$${(summary?.monthlyUsd ?? 0).toFixed(2)}`}
          subtitle="по активным подпискам"
          icon={<DollarSign size={18} />}
          color="green"
          delay={0}
        />
        <MetricCard
          title="Yearly burn"
          value={`$${(summary?.yearlyUsd ?? 0).toFixed(2)}`}
          subtitle="экстраполяция × 12"
          icon={<DollarSign size={18} />}
          color="cyan"
          delay={0.06}
        />
        <MetricCard
          title="Active subs"
          value={`${summary?.activeCount ?? 0}`}
          subtitle={`всего: ${summary?.totalCount ?? 0}`}
          icon={<CheckSquare size={18} />}
          color="amber"
          delay={0.12}
        />
        <MetricCard
          title="Next renewal"
          value={summary?.upcoming?.[0] ? `${summary.upcoming[0].days}d` : "—"}
          subtitle={summary?.upcoming?.[0]?.service ?? "нет ближайших"}
          icon={<CalendarClock size={18} />}
          color="purple"
          delay={0.18}
        />
      </div>

      {/* Upcoming renewals */}
      {summary?.upcoming && summary.upcoming.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass gradient-border rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2 mb-3">
            <CalendarClock size={14} className="text-accent" />
            Ближайшие списания (≤14 дней)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {summary.upcoming.map((u) => {
              const urgent = u.days <= 3;
              return (
                <div
                  key={u.id}
                  className={clsx(
                    "rounded-xl p-3 border",
                    urgent ? "bg-neon-red/5 border-neon-red/30" : "bg-bg-elevated border-border",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-text-primary">{u.service}</span>
                    <span className={clsx("text-[10px] font-mono px-1.5 py-0.5 rounded", urgent ? "bg-neon-red/15 text-neon-red" : "bg-accent/10 text-accent")}>
                      {u.days === 0 ? "today" : u.days === 1 ? "tomorrow" : `${u.days}d`}
                    </span>
                  </div>
                  <div className="text-[11px] text-text-muted font-mono mt-1">
                    {u.date} · ${u.priceUsd.toFixed(2)}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Filter */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-text-muted">Filter:</span>
        {(["all", "active", "trial", "paused", "cancelled"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setStatusFilter(f)}
            className={clsx(
              "px-3 py-1 rounded-md text-[11px] uppercase tracking-wider transition-colors",
              statusFilter === f ? "bg-white/10 text-text-primary" : "text-text-secondary hover:bg-white/5 hover:text-text-primary",
            )}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Add/Edit form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="glass gradient-border rounded-2xl p-5"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-text-primary">
                {editId ? "Редактировать подписку" : "Новая подписка"}
              </h3>
              <button onClick={() => { setShowForm(false); setEditId(null); setError(null); }} className="text-text-muted hover:text-text-primary">
                <X size={16} />
              </button>
            </div>
            {error && (
              <div className="mb-3 px-3 py-2 rounded-lg bg-neon-red/10 border border-neon-red/30 text-neon-red text-xs flex items-center gap-2">
                <AlertTriangle size={12} /> {error}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <FormField label="Service *" value={form.service} onChange={(v) => setForm({ ...form, service: v })} placeholder="Claude Max" />
              <FormField label="Plan" value={form.plan} onChange={(v) => setForm({ ...form, plan: v })} placeholder="Pro / Max / Annual" />
              <FormField label="Price USD *" type="number" value={form.priceUsd} onChange={(v) => setForm({ ...form, priceUsd: v })} placeholder="20" />
              <FormSelect label="Cycle *" value={form.cycle} onChange={(v) => setForm({ ...form, cycle: v as SubCycle })} options={[["weekly", "Weekly"], ["monthly", "Monthly"], ["annual", "Annual"]]} />
              <FormField label="Last paid *" type="date" value={form.lastPaid} onChange={(v) => setForm({ ...form, lastPaid: v })} />
              <FormField label="Next renewal (optional override)" type="date" value={form.nextRenewal} onChange={(v) => setForm({ ...form, nextRenewal: v })} />
              <FormSelect label="Status *" value={form.status} onChange={(v) => setForm({ ...form, status: v as SubStatus })} options={[["active", "Active"], ["trial", "Trial"], ["paused", "Paused"], ["cancelled", "Cancelled"]]} />
              <FormField label="Account" value={form.account} onChange={(v) => setForm({ ...form, account: v })} placeholder="email@example.com" />
              <FormField label="URL" value={form.url} onChange={(v) => setForm({ ...form, url: v })} placeholder="https://..." />
              <div className="md:col-span-3">
                <FormField label="Note" value={form.note} onChange={(v) => setForm({ ...form, note: v })} placeholder="например — отменить до 12.05" />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => { setShowForm(false); setEditId(null); setError(null); }}
                className="px-3 py-1.5 rounded-lg text-xs text-text-secondary hover:text-text-primary hover:bg-white/5 transition-colors"
              >
                Отмена
              </button>
              <button
                onClick={submit}
                disabled={saving}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-accent text-bg-primary text-xs font-semibold hover:bg-accent-light disabled:opacity-50 transition-colors"
              >
                {saving ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}
                {editId ? "Сохранить" : "Добавить"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Table */}
      <div className="glass gradient-border rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles size={14} className="text-accent" />
          <h2 className="text-sm font-semibold text-text-primary">Все подписки</h2>
          <span className="text-xs text-text-muted ml-auto">{filtered.length} / {items.length}</span>
        </div>

        {filtered.length === 0 ? (
          <div className="py-10 text-center text-text-muted text-sm">
            {loading ? "Загрузка..." : "Нет подписок. Нажми «+ Добавить» чтобы создать первую."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs text-text-secondary font-medium py-2.5 px-3">Service</th>
                  <th className="text-left text-xs text-text-secondary font-medium py-2.5 px-3">Plan</th>
                  <th className="text-right text-xs text-text-secondary font-medium py-2.5 px-3">Price</th>
                  <th className="text-left text-xs text-text-secondary font-medium py-2.5 px-3">Cycle</th>
                  <th className="text-right text-xs text-text-secondary font-medium py-2.5 px-3">≈ $/mo</th>
                  <th className="text-left text-xs text-text-secondary font-medium py-2.5 px-3">Renewal</th>
                  <th className="text-left text-xs text-text-secondary font-medium py-2.5 px-3">Status</th>
                  <th className="text-right text-xs text-text-secondary font-medium py-2.5 px-3 w-24"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => {
                  const urgent = s.daysUntilRenewal >= 0 && s.daysUntilRenewal <= 3 && (s.status === "active" || s.status === "trial");
                  const overdue = s.daysUntilRenewal < 0 && (s.status === "active" || s.status === "trial");
                  return (
                    <tr key={s.id} className="border-b border-border/50 hover:bg-bg-surface-hover transition-colors group">
                      <td className="py-2.5 px-3 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="text-text-primary font-medium">{s.service}</span>
                          {s.url && (
                            <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-text-muted hover:text-accent" aria-label="Open service">
                              <ExternalLink size={11} />
                            </a>
                          )}
                        </div>
                        {s.account && <div className="text-[10px] text-text-muted font-mono mt-0.5">{s.account}</div>}
                        {s.note && <div className="text-[10px] text-text-muted mt-0.5 max-w-[260px] truncate" title={s.note}>{s.note}</div>}
                      </td>
                      <td className="py-2.5 px-3 text-xs text-text-secondary">{s.plan ?? "—"}</td>
                      <td className="py-2.5 px-3 text-xs font-mono text-text-primary text-right">${s.priceUsd.toFixed(2)}</td>
                      <td className="py-2.5 px-3 text-xs text-text-secondary">{CYCLE_LABEL[s.cycle]}</td>
                      <td className="py-2.5 px-3 text-xs font-mono text-neon-green text-right">${s.monthlyEqUsd.toFixed(2)}</td>
                      <td className="py-2.5 px-3 text-xs">
                        <div className={clsx("font-mono", overdue ? "text-neon-red" : urgent ? "text-neon-amber" : "text-text-secondary")}>
                          {s.effectiveRenewal}
                        </div>
                        <div className={clsx("text-[10px]", overdue ? "text-neon-red" : urgent ? "text-neon-amber" : "text-text-muted")}>
                          {overdue ? `${-s.daysUntilRenewal}d overdue` : s.daysUntilRenewal === 0 ? "today" : `in ${s.daysUntilRenewal}d`}
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={clsx("text-[10px] font-medium px-2 py-0.5 rounded-full", STATUS_COLORS[s.status])}>{s.status}</span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => startEdit(s)}
                            className="p-1 rounded hover:bg-accent/10 text-text-muted hover:text-accent transition-colors"
                            aria-label="Edit"
                          >
                            <Pencil size={12} />
                          </button>
                          <button
                            onClick={() => remove(s.id)}
                            className="p-1 rounded hover:bg-neon-red/10 text-text-muted hover:text-neon-red transition-colors"
                            aria-label="Delete"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </motion.div>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: "text" | "number" | "date";
}
function FormField({ label, value, onChange, placeholder, type = "text" }: FieldProps) {
  return (
    <div>
      <label className="text-[10px] text-text-muted uppercase tracking-wider mb-1 block">{label}</label>
      <input
        type={type}
        step={type === "number" ? "0.01" : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 rounded-lg bg-bg-elevated border border-border text-text-primary text-xs font-mono focus:border-accent/50 focus:outline-none transition-colors"
      />
    </div>
  );
}

interface SelectProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: [string, string][];
}
function FormSelect({ label, value, onChange, options }: SelectProps) {
  return (
    <div>
      <label className="text-[10px] text-text-muted uppercase tracking-wider mb-1 block">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-lg bg-bg-elevated border border-border text-text-primary text-xs focus:border-accent/50 focus:outline-none transition-colors"
      >
        {options.map(([v, lbl]) => <option key={v} value={v}>{lbl}</option>)}
      </select>
    </div>
  );
}
