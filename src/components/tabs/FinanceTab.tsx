"use client";

import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  ArrowUpDown,
  Calendar,
  Wallet,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  Filter,
  Loader2,
} from "lucide-react";
import MetricCard from "../MetricCard";
import clsx from "clsx";

interface Transaction {
  id: string;
  date: string;
  amountUsd: number;
  amountRub: number;
  rate: number;
  type: "Вывод" | "Ввод";
}

const seedTransactions: Omit<Transaction, "id">[] = [
  { date: "18.08.2023", amountUsd: 99.9, amountRub: 9690, rate: 97.0, type: "Вывод" },
  { date: "05.09.2023", amountUsd: 30.0, amountRub: 2945, rate: 98.15, type: "Вывод" },
  { date: "13.09.2023", amountUsd: 20.0, amountRub: 1928, rate: 96.4, type: "Вывод" },
  { date: "10.11.2023", amountUsd: 105.98, amountRub: 10000, rate: 94.36, type: "Вывод" },
  { date: "16.11.2023", amountUsd: 1679.7, amountRub: 154364, rate: 91.9, type: "Вывод" },
  { date: "02.12.2023", amountUsd: 220.0, amountRub: 20141, rate: 91.55, type: "Вывод" },
  { date: "22.12.2023", amountUsd: 11.0, amountRub: 1004, rate: 91.26, type: "Ввод" },
  { date: "20.06.2024", amountUsd: 1059.0, amountRub: 94251, rate: 89.0, type: "Вывод" },
  { date: "02.09.2024", amountUsd: 1091.11, amountRub: 100000, rate: 91.65, type: "Вывод" },
  { date: "11.09.2024", amountUsd: 1085.18, amountRub: 99999, rate: 92.15, type: "Вывод" },
  { date: "18.09.2024", amountUsd: 1008.25, amountRub: 92860, rate: 92.1, type: "Вывод" },
  { date: "07.10.2024", amountUsd: 1060.44, amountRub: 99999, rate: 94.3, type: "Вывод" },
  { date: "22.10.2024", amountUsd: 521.92, amountRub: 50000, rate: 95.8, type: "Вывод" },
  { date: "16.11.2024", amountUsd: 4926.1, amountRub: 499999, rate: 101.5, type: "Вывод" },
  { date: "22.11.2024", amountUsd: 2909.79, amountRub: 299999, rate: 103.1, type: "Вывод" },
  { date: "22.12.2024", amountUsd: 700.8, amountRub: 72645, rate: 103.66, type: "Вывод" },
  { date: "20.01.2025", amountUsd: 693.43, amountRub: 75001, rate: 108.16, type: "Вывод" },
  { date: "09.02.2025", amountUsd: 101.68, amountRub: 9999, rate: 98.34, type: "Вывод" },
  { date: "10.02.2025", amountUsd: 101.53, amountRub: 10001, rate: 98.5, type: "Вывод" },
  { date: "19.02.2025", amountUsd: 804.08, amountRub: 75101, rate: 93.4, type: "Вывод" },
  { date: "22.02.2025", amountUsd: 110.93, amountRub: 10000, rate: 90.15, type: "Вывод" },
  { date: "03.03.2025", amountUsd: 98.68, amountRub: 9029, rate: 91.5, type: "Вывод" },
  { date: "08.03.2025", amountUsd: 164.84, amountRub: 15000, rate: 91.0, type: "Вывод" },
  { date: "15.03.2025", amountUsd: 168.16, amountRub: 15000, rate: 89.2, type: "Вывод" },
  { date: "20.03.2025", amountUsd: 805.5, amountRub: 69998, rate: 86.9, type: "Вывод" },
  { date: "02.04.2025", amountUsd: 230.95, amountRub: 20000, rate: 86.6, type: "Вывод" },
  { date: "08.04.2025", amountUsd: 112.74, amountRub: 10000, rate: 88.7, type: "Вывод" },
  { date: "12.04.2025", amountUsd: 332.56, amountRub: 29365, rate: 88.3, type: "Вывод" },
  { date: "20.04.2025", amountUsd: 156.84, amountRub: 13112, rate: 83.6, type: "Вывод" },
  { date: "20.04.2025", amountUsd: 275.75, amountRub: 23011, rate: 83.45, type: "Вывод" },
  { date: "20.04.2025", amountUsd: 242.42, amountRub: 20000, rate: 82.5, type: "Вывод" },
  { date: "24.04.2025", amountUsd: 169.88, amountRub: 14280, rate: 84.06, type: "Вывод" },
  { date: "06.05.2025", amountUsd: 2305.0, amountRub: 189148, rate: 82.06, type: "Вывод" },
  { date: "19.05.2025", amountUsd: 1190.48, amountRub: 100000, rate: 84.0, type: "Вывод" },
  { date: "13.06.2025", amountUsd: 670.0, amountRub: 54498, rate: 81.34, type: "Вывод" },
  { date: "23.06.2025", amountUsd: 426.78, amountRub: 34143, rate: 80.0, type: "Вывод" },
  { date: "25.06.2025", amountUsd: 864.0, amountRub: 70001, rate: 81.02, type: "Вывод" },
  { date: "01.07.2025", amountUsd: 249.84, amountRub: 20000, rate: 80.05, type: "Вывод" },
  { date: "05.07.2025", amountUsd: 864.0, amountRub: 66614, rate: 77.1, type: "Вывод" },
  { date: "19.07.2025", amountUsd: 350.0, amountRub: 28357, rate: 81.02, type: "Вывод" },
  { date: "07.08.2025", amountUsd: 871.0, amountRub: 68005, rate: 78.08, type: "Вывод" },
  { date: "15.08.2025", amountUsd: 749.0, amountRub: 58238, rate: 77.76, type: "Вывод" },
  { date: "27.08.2025", amountUsd: 1000.0, amountRub: 78055, rate: 78.06, type: "Вывод" },
  { date: "21.09.2025", amountUsd: 1031.0, amountRub: 82954, rate: 80.46, type: "Вывод" },
  { date: "22.10.2025", amountUsd: 4000.0, amountRub: 326000, rate: 81.5, type: "Вывод" },
  { date: "06.01.2026", amountUsd: 970.0, amountRub: 76722, rate: 79.09, type: "Вывод" },
  { date: "21.01.2026", amountUsd: 515.0, amountRub: 40125, rate: 77.91, type: "Вывод" },
  { date: "07.02.2026", amountUsd: 866.0, amountRub: 65957, rate: 76.16, type: "Вывод" },
  { date: "12.02.2026", amountUsd: 400.0, amountRub: 29886, rate: 74.72, type: "Вывод" },
  { date: "25.03.2026", amountUsd: 3700.0, amountRub: 298000, rate: 80.54, type: "Вывод" },
  { date: "15.04.2026", amountUsd: 500.0, amountRub: 38000, rate: 76.0, type: "Вывод" },
];

function parseDate(d: string): Date {
  const [day, month, year] = d.split(".");
  return new Date(+year, +month - 1, +day);
}

function getTodayDate(): string {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}.${mm}.${d.getFullYear()}`;
}

function formatNumber(n: number): string {
  return n.toLocaleString("ru-RU");
}

function getMonthKey(d: string): string {
  const [, month, year] = d.split(".");
  return `${year}-${month}`;
}

function getMonthLabel(key: string): string {
  const [year, month] = key.split("-");
  const months = ["Янв", "Фев", "Мар", "Апр", "Май", "Июн", "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек"];
  return `${months[+month - 1]} '${year.slice(2)}`;
}

function getYearKey(d: string): string {
  return d.split(".")[2];
}

type SortField = "date" | "amountUsd" | "amountRub" | "rate";
type SortDir = "asc" | "desc";
type Period = "1m" | "3m" | "6m" | "1y" | "all" | "custom";

const periodLabels: Record<Exclude<Period, "custom">, string> = {
  "1m": "1 мес",
  "3m": "3 мес",
  "6m": "6 мес",
  "1y": "1 год",
  all: "Всё время",
};

function getPeriodStart(period: Period): Date | null {
  if (period === "all" || period === "custom") return null;
  const now = new Date();
  const map: Record<string, number> = { "1m": 1, "3m": 3, "6m": 6, "1y": 12 };
  now.setMonth(now.getMonth() - map[period]);
  return now;
}

function RateChart({ points }: { points: Transaction[] }) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const pts = useMemo(
    () => [...points].sort((a, b) => parseDate(a.date).getTime() - parseDate(b.date).getTime()),
    [points],
  );

  const chart = useMemo(() => {
    if (pts.length === 0) return null;
    const W = 1000;
    const H = 200;
    const padL = 8;
    const padR = 8;
    const padT = 12;
    const padB = 12;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;
    const rates = pts.map((t) => t.rate);
    const min = Math.min(...rates);
    const max = Math.max(...rates);
    const range = max - min || 1;
    const valPad = range * 0.1;
    const minT = parseDate(pts[0].date).getTime();
    const maxT = parseDate(pts[pts.length - 1].date).getTime();
    const tRange = maxT - minT || 1;
    const toX = (d: string) => padL + ((parseDate(d).getTime() - minT) / tRange) * innerW;
    const toY = (r: number) => padT + innerH - ((r - min + valPad) / (range + valPad * 2)) * innerH;
    const coords = pts.map((t) => ({ x: toX(t.date), y: toY(t.rate), t }));
    const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(2)},${c.y.toFixed(2)}`).join(" ");
    const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(2)},${padT + innerH} L${coords[0].x.toFixed(2)},${padT + innerH} Z`;
    return { W, H, padL, padR, padT, padB, innerW, innerH, coords, linePath, areaPath };
  }, [pts]);

  if (!chart || pts.length === 0) {
    return <div className="h-48 flex items-center justify-center text-text-muted text-sm">Нет данных за выбранный период</div>;
  }

  const { W, H, padT, innerH, coords, linePath, areaPath } = chart;
  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = wrapperRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const xPx = e.clientX - rect.left;
    const xSvg = (xPx / rect.width) * W;
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < coords.length; i++) {
      const d = Math.abs(coords[i].x - xSvg);
      if (d < bestDist) { bestDist = d; best = i; }
    }
    setHoverIdx(best);
  };

  const hover = hoverIdx != null ? coords[hoverIdx] : null;
  const hoverLeftPct = hover ? (hover.x / W) * 100 : 0;
  const hoverTopPct = hover ? (hover.y / H) * 100 : 0;
  const tooltipOnLeft = hoverLeftPct > 70;

  return (
    <div
      ref={wrapperRef}
      onMouseMove={handleMove}
      onMouseLeave={() => setHoverIdx(null)}
      className="relative h-48 cursor-crosshair select-none"
    >
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
        <defs>
          <linearGradient id="rateGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5dd9a3" stopOpacity="0.35" />
            <stop offset="50%" stopColor="#5dd9a3" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#5dd9a3" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
          const y = padT + innerH * frac;
          return <line key={frac} x1="0" y1={y} x2={W} y2={y} stroke="rgba(180,140,80,0.08)" strokeWidth="1" vectorEffect="non-scaling-stroke" />;
        })}
        <path d={areaPath} fill="url(#rateGrad)" />
        <path d={linePath} fill="none" stroke="#5dd9a3" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        {hover && (
          <line x1={hover.x} y1={padT} x2={hover.x} y2={padT + innerH} stroke="#5dd9a3" strokeOpacity="0.4" strokeWidth="1" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
        )}
      </svg>

      {coords.map((c, i) => {
        const active = hoverIdx === i;
        return (
          <span
            key={i}
            className="absolute pointer-events-none rounded-full transition-all"
            style={{
              left: `${(c.x / W) * 100}%`,
              top: `${(c.y / H) * 100}%`,
              width: active ? 10 : 5,
              height: active ? 10 : 5,
              transform: "translate(-50%, -50%)",
              background: active ? "#5dd9a3" : "rgba(93,217,163,0.85)",
              boxShadow: active ? "0 0 12px rgba(93,217,163,0.9)" : "0 0 4px rgba(93,217,163,0.4)",
              border: "1.5px solid #0c0a08",
              zIndex: active ? 2 : 1,
            }}
          />
        );
      })}

      {hover && (
        <div
          className="absolute z-20 pointer-events-none"
          style={{
            left: `${hoverLeftPct}%`,
            top: `${hoverTopPct}%`,
            transform: `translate(${tooltipOnLeft ? "calc(-100% - 12px)" : "12px"}, -50%)`,
          }}
        >
          <div className="glass rounded-lg px-3 py-2 text-[11px] whitespace-nowrap shadow-xl border border-border min-w-[140px]">
            <div className="text-text-muted text-[10px] mb-1">{hover.t.date}</div>
            <div className="font-mono text-neon-green font-semibold text-sm leading-tight">₽{hover.t.rate.toFixed(2)}</div>
            <div className="flex items-center justify-between gap-3 mt-1.5 pt-1.5 border-t border-border">
              <span className="text-text-muted">${formatNumber(Math.round(hover.t.amountUsd * 100) / 100)}</span>
              <span className="text-text-secondary font-mono">₽{formatNumber(hover.t.amountRub)}</span>
            </div>
          </div>
        </div>
      )}

      <div className="absolute inset-x-0 -bottom-5 flex justify-between text-[10px] text-text-muted font-mono pointer-events-none">
        <span>{pts[0].date}</span>
        {pts.length > 2 && <span>{pts[Math.floor(pts.length / 2)].date}</span>}
        <span>{pts[pts.length - 1].date}</span>
      </div>
    </div>
  );
}

export default function FinanceTab() {
  const [sortField, setSortField] = useState<SortField>("date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [period, setPeriod] = useState<Period>("all");

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  };

  const [data, setData] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({ date: getTodayDate(), amountUsd: "", amountRub: "", rate: "", type: "Вывод" as "Вывод" | "Ввод" });
  const [formMsg, setFormMsg] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const [showCustomRange, setShowCustomRange] = useState(false);
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");

  const reload = useCallback(async () => {
    try {
      const res = await fetch("/api/finance");
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const periodStart = useMemo(() => getPeriodStart(period), [period]);

  const periodFiltered = useMemo(() => {
    if (period === "custom") {
      const from = customFrom ? parseDate(customFrom) : null;
      const to = customTo ? parseDate(customTo) : null;
      return data.filter((t) => {
        const d = parseDate(t.date);
        if (from && d < from) return false;
        if (to && d > to) return false;
        return true;
      });
    }
    return periodStart ? data.filter((t) => parseDate(t.date) >= periodStart) : data;
  }, [data, period, periodStart, customFrom, customTo]);

  const withdrawals = useMemo(
    () => periodFiltered.filter((t) => t.type === "Вывод"),
    [periodFiltered],
  );

  const totalRub = useMemo(
    () => withdrawals.reduce((s, t) => s + t.amountRub, 0),
    [withdrawals],
  );
  const totalUsd = useMemo(
    () => withdrawals.reduce((s, t) => s + t.amountUsd, 0),
    [withdrawals],
  );
  const avgRate = useMemo(
    () => withdrawals.length ? withdrawals.reduce((s, t) => s + t.rate, 0) / withdrawals.length : 0,
    [withdrawals],
  );

  const monthlyData = useMemo(() => {
    const map = new Map<string, { rub: number; usd: number; count: number }>();
    withdrawals.forEach((t) => {
      const key = getMonthKey(t.date);
      const prev = map.get(key) ?? { rub: 0, usd: 0, count: 0 };
      map.set(key, {
        rub: prev.rub + t.amountRub,
        usd: prev.usd + t.amountUsd,
        count: prev.count + 1,
      });
    });
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, agg]) => ({
        key,
        label: getMonthLabel(key),
        rub: agg.rub,
        usd: agg.usd,
        rate: agg.usd > 0 ? agg.rub / agg.usd : 0,
      }));
  }, [withdrawals]);

  const yearlyData = useMemo(() => {
    const map = new Map<string, { rub: number; usd: number; count: number }>();
    withdrawals.forEach((t) => {
      const year = getYearKey(t.date);
      const prev = map.get(year) ?? { rub: 0, usd: 0, count: 0 };
      map.set(year, {
        rub: prev.rub + t.amountRub,
        usd: prev.usd + t.amountUsd,
        count: prev.count + 1,
      });
    });
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [withdrawals]);

  const maxMonthly = useMemo(
    () => Math.max(...monthlyData.map((m) => m.rub), 1),
    [monthlyData],
  );

  const filtered = useMemo(() => {
    const list = [...periodFiltered];
    list.sort((a, b) => {
      let cmp = 0;
      if (sortField === "date") {
        cmp = parseDate(a.date).getTime() - parseDate(b.date).getTime();
      } else if (sortField === "amountUsd") {
        cmp = a.amountUsd - b.amountUsd;
      } else if (sortField === "amountRub") {
        cmp = a.amountRub - b.amountRub;
      } else {
        cmp = a.rate - b.rate;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
    return list;
  }, [sortField, sortDir, periodFiltered]);

  const allWithdrawals = useMemo(() => data.filter((t) => t.type === "Вывод"), [data]);
  const lastRate = allWithdrawals.length ? allWithdrawals[allWithdrawals.length - 1].rate : 0;
  const prevRate = allWithdrawals.length > 1 ? allWithdrawals[allWithdrawals.length - 2].rate : lastRate;
  const rateTrend = lastRate > prevRate ? "up" : lastRate < prevRate ? "down" : "neutral";

  const computedRate = useMemo(() => {
    const usd = parseFloat(formData.amountUsd);
    const rub = parseFloat(formData.amountRub);
    if (!usd || !rub || usd <= 0) return 0;
    return rub / usd;
  }, [formData.amountUsd, formData.amountRub]);

  const handleAdd = async () => {
    setFormMsg(null);
    if (!formData.date) { setFormMsg({ kind: "error", text: "Укажи дату" }); return; }
    if (!/^\d{2}\.\d{2}\.\d{4}$/.test(formData.date)) { setFormMsg({ kind: "error", text: "Дата должна быть в формате ДД.ММ.ГГГГ" }); return; }
    const usd = parseFloat(formData.amountUsd);
    const rub = parseFloat(formData.amountRub);
    if (!formData.amountUsd || !Number.isFinite(usd) || usd <= 0) { setFormMsg({ kind: "error", text: "Сумма $ должна быть положительным числом" }); return; }
    if (!formData.amountRub || !Number.isFinite(rub) || rub <= 0) { setFormMsg({ kind: "error", text: "Сумма ₽ должна быть положительным числом" }); return; }
    if (!computedRate || computedRate <= 0) { setFormMsg({ kind: "error", text: "Не удалось вычислить курс" }); return; }
    setSaving(true);
    try {
      const payload = { date: formData.date, amountUsd: usd, amountRub: rub, rate: computedRate, type: formData.type };
      const res = await fetch("/api/finance", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingId ? { id: editingId, ...payload } : payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error || `HTTP ${res.status}`);
      }
      await reload();
      setFormMsg({ kind: "success", text: editingId ? "Запись обновлена" : "Запись сохранена" });
      setEditingId(null);
      setFormData({ date: getTodayDate(), amountUsd: "", amountRub: "", rate: "", type: "Вывод" });
      setTimeout(() => { setShowAddForm(false); setFormMsg(null); }, 1200);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Ошибка сохранения";
      setFormMsg({ kind: "error", text: `Не сохранено: ${msg}` });
      console.error("[finance] save failed", e);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (id: string) => {
    const t = data.find((x) => x.id === id);
    if (!t) return;
    setFormMsg(null);
    setFormData({ date: t.date, amountUsd: String(t.amountUsd), amountRub: String(t.amountRub), rate: "", type: t.type });
    setEditingId(id);
    setShowAddForm(true);
  };

  const handleDelete = async (id: string) => {
    setSaving(true);
    try {
      await fetch("/api/finance", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      await reload();
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">P2P Финансы</h1>
          <p className="text-sm text-text-secondary mt-1">
            Аналитика выводов с криптовалюты
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 glass rounded-xl px-1 py-1 relative">
            {(Object.entries(periodLabels) as [Exclude<Period, "custom">, string][]).map(([key, label]) => (
              <button
                key={key}
                onClick={() => { setPeriod(key); setShowCustomRange(false); }}
                className={clsx(
                  "px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200",
                  period === key
                    ? "bg-accent/20 text-accent shadow-sm"
                    : "text-text-muted hover:text-text-secondary",
                )}
              >
                {label}
              </button>
            ))}
            <button
              onClick={() => setShowCustomRange((v) => !v)}
              className={clsx(
                "p-1.5 rounded-lg transition-all duration-200",
                period === "custom"
                  ? "bg-accent/20 text-accent"
                  : "text-text-muted hover:text-text-secondary",
              )}
              title="Кастомный период"
            >
              <Filter size={14} />
            </button>
            {showCustomRange && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-full right-0 mt-2 rounded-xl p-4 border border-border shadow-xl z-40 min-w-[280px]"
                style={{ background: "#1a1612", backdropFilter: "none" }}
              >
                <div className="text-xs font-semibold text-text-primary mb-3">Кастомный период</div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex-1">
                    <label className="text-[10px] text-text-muted uppercase tracking-wider mb-1 block">От</label>
                    <input
                      type="text"
                      placeholder="ДД.ММ.ГГГГ"
                      value={customFrom}
                      onChange={(e) => setCustomFrom(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-bg-elevated border border-border text-text-primary text-xs font-mono focus:border-accent/50 focus:outline-none transition-colors"
                    />
                  </div>
                  <span className="text-text-muted mt-4">—</span>
                  <div className="flex-1">
                    <label className="text-[10px] text-text-muted uppercase tracking-wider mb-1 block">До</label>
                    <input
                      type="text"
                      placeholder="ДД.ММ.ГГГГ"
                      value={customTo}
                      onChange={(e) => setCustomTo(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-bg-elevated border border-border text-text-primary text-xs font-mono focus:border-accent/50 focus:outline-none transition-colors"
                    />
                  </div>
                </div>
                <button
                  onClick={() => { setPeriod("custom"); setShowCustomRange(false); }}
                  className="w-full py-1.5 rounded-lg bg-accent/15 text-accent text-xs font-medium hover:bg-accent/25 transition-colors border border-accent/20"
                >
                  Применить
                </button>
              </motion.div>
            )}
          </div>
          <button
            onClick={() => { setEditingId(null); setFormMsg(null); setFormData({ date: getTodayDate(), amountUsd: "", amountRub: "", rate: "", type: "Вывод" }); setShowAddForm(true); }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-accent/15 text-accent hover:bg-accent/25 transition-all text-xs font-medium border border-accent/20"
          >
            <Plus size={14} />
            Добавить
          </button>
          {(loading || saving) && <Loader2 size={14} className="text-text-muted animate-spin" />}
        </div>
      </div>

      {/* Add/Edit Form */}
      {showAddForm && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass gradient-border rounded-2xl p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-text-primary">
              {editingId !== null ? "Редактировать операцию" : "Новая операция"}
            </h3>
            <button onClick={() => { setShowAddForm(false); setEditingId(null); setFormMsg(null); }} className="text-text-muted hover:text-text-primary">
              <X size={16} />
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div>
              <label className="text-[10px] text-text-muted uppercase tracking-wider mb-1 block">Дата</label>
              <input
                type="text"
                placeholder="ДД.ММ.ГГГГ"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-bg-elevated border border-border text-text-primary text-xs font-mono focus:border-accent/50 focus:outline-none transition-colors"
              />
            </div>
            <div>
              <label className="text-[10px] text-text-muted uppercase tracking-wider mb-1 block">Сумма $</label>
              <input
                type="number"
                step="0.01"
                value={formData.amountUsd}
                onChange={(e) => setFormData({ ...formData, amountUsd: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-bg-elevated border border-border text-text-primary text-xs font-mono focus:border-accent/50 focus:outline-none transition-colors"
              />
            </div>
            <div>
              <label className="text-[10px] text-text-muted uppercase tracking-wider mb-1 block">Сумма ₽</label>
              <input
                type="number"
                step="1"
                value={formData.amountRub}
                onChange={(e) => setFormData({ ...formData, amountRub: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-bg-elevated border border-border text-text-primary text-xs font-mono focus:border-accent/50 focus:outline-none transition-colors"
              />
            </div>
            <div>
              <label className="text-[10px] text-text-muted uppercase tracking-wider mb-1 block">Курс (авто)</label>
              <input
                type="text"
                readOnly
                value={computedRate ? `₽${computedRate.toFixed(2)}` : "—"}
                tabIndex={-1}
                className="w-full px-3 py-2 rounded-lg bg-bg-elevated/50 border border-border/50 text-text-muted text-xs font-mono cursor-not-allowed"
              />
            </div>
            <div>
              <label className="text-[10px] text-text-muted uppercase tracking-wider mb-1 block">Тип</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as "Вывод" | "Ввод" })}
                className="w-full px-3 py-2 rounded-lg bg-bg-elevated border border-border text-text-primary text-xs focus:border-accent/50 focus:outline-none transition-colors"
              >
                <option value="Вывод">Вывод</option>
                <option value="Ввод">Ввод</option>
              </select>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <button
              onClick={handleAdd}
              disabled={saving}
              className="px-6 py-2.5 rounded-lg bg-accent text-bg-primary text-sm font-semibold hover:bg-accent-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
              {saving ? "Сохраняю…" : editingId ? "Обновить" : "Сохранить"}
            </button>
            <button
              onClick={() => { setShowAddForm(false); setEditingId(null); setFormMsg(null); }}
              disabled={saving}
              className="px-4 py-2.5 rounded-lg border border-border text-text-secondary text-sm hover:text-text-primary hover:border-text-muted transition-colors disabled:opacity-50"
            >
              Отмена
            </button>
            {formMsg && (
              <div className={clsx(
                "flex-1 px-3 py-2 rounded-lg text-xs font-medium border",
                formMsg.kind === "error"
                  ? "bg-red-500/10 border-red-500/30 text-red-300"
                  : "bg-emerald-500/10 border-emerald-500/30 text-emerald-300",
              )}>
                {formMsg.text}
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          title="Всего выведено ₽"
          value={`₽${formatNumber(Math.round(totalRub))}`}
          subtitle={`${withdrawals.length} операций`}
          icon={<Wallet size={18} />}
          color="green"
          delay={0}
        />
        <MetricCard
          title="Всего выведено $"
          value={`$${formatNumber(Math.round(totalUsd))}`}
          trend="up"
          trendValue="all time"
          icon={<DollarSign size={18} />}
          color="cyan"
          delay={0.08}
        />
        <MetricCard
          title="Средний курс"
          value={`₽${avgRate.toFixed(2)}`}
          subtitle="за 1 USDT"
          icon={<ArrowUpDown size={18} />}
          color="amber"
          delay={0.16}
        />
        <MetricCard
          title="Последний курс"
          value={`₽${lastRate.toFixed(2)}`}
          trend={rateTrend as "up" | "down" | "neutral"}
          trendValue={`${rateTrend === "up" ? "+" : ""}${(lastRate - prevRate).toFixed(2)}`}
          icon={<TrendingUp size={18} />}
          color="purple"
          delay={0.24}
        />
      </div>

      {/* Monthly breakdown — full width */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass gradient-border rounded-2xl p-5"
      >
        <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2 mb-4">
          <Calendar size={14} className="text-accent" />
          Выводы по месяцам
        </h2>
        <div className="grid grid-cols-[auto_1fr_auto_auto_auto] gap-x-4 gap-y-2 items-center text-xs">
          <div className="text-[10px] uppercase tracking-wider text-text-muted">Месяц</div>
          <div className="text-[10px] uppercase tracking-wider text-text-muted">Доля</div>
          <div className="text-[10px] uppercase tracking-wider text-text-muted text-right">Курс</div>
          <div className="text-[10px] uppercase tracking-wider text-text-muted text-right">Сумма $</div>
          <div className="text-[10px] uppercase tracking-wider text-text-muted text-right">Сумма ₽</div>
          {monthlyData.map((m, i) => (
            <div key={m.key} className="contents">
              <span className="text-text-secondary font-mono">{m.label}</span>
              <div className="w-full h-2 bg-bg-elevated rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(m.rub / maxMonthly) * 100}%` }}
                  transition={{ duration: 0.8, delay: 0.35 + i * 0.02, ease: [0.4, 0, 0.2, 1] }}
                  className="h-full rounded-full bg-gradient-to-r from-accent to-accent-dark"
                />
              </div>
              <span className="font-mono text-text-primary text-right">₽{m.rate.toFixed(2)}</span>
              <span className="font-mono text-neon-cyan text-right">${formatNumber(Math.round(m.usd))}</span>
              <span className="font-mono font-medium text-neon-green text-right">₽{formatNumber(Math.round(m.rub))}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Rate Trend */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass gradient-border rounded-2xl p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2">
            <TrendingDown size={14} className="text-neon-amber" />
            Динамика курса USDT/RUB
          </h2>
          {withdrawals.length > 0 && (
            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="text-text-muted">Мин: <span className="text-neon-cyan">₽{Math.min(...withdrawals.map((t) => t.rate)).toFixed(2)}</span></span>
              <span className="text-text-muted">Макс: <span className="text-neon-amber">₽{Math.max(...withdrawals.map((t) => t.rate)).toFixed(2)}</span></span>
            </div>
          )}
        </div>
        <RateChart points={withdrawals} />
      </motion.div>

      {/* Yearly Summary — full width */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.42 }}
        className="glass gradient-border rounded-2xl p-5"
      >
        <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2 mb-4">
          <TrendingUp size={14} className="text-neon-green" />
          По годам
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {yearlyData.map(([year, data]) => (
            <div key={year} className="glass rounded-xl p-3.5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-text-primary">{year}</span>
                <span className="text-[10px] text-text-muted">{data.count} оп.</span>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-text-secondary">Рубли</span>
                  <span className="font-mono text-neon-green">₽{formatNumber(Math.round(data.rub))}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-text-secondary">Доллары</span>
                  <span className="font-mono text-neon-cyan">${formatNumber(Math.round(data.usd))}</span>
                </div>
                <div className="flex justify-between text-xs pt-1 border-t border-border/40 mt-1">
                  <span className="text-text-muted">Средний курс</span>
                  <span className="font-mono text-text-primary">₽{(data.usd > 0 ? data.rub / data.usd : 0).toFixed(2)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Transactions Table */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
        className="glass gradient-border rounded-2xl p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-text-primary">
            Все операции
          </h2>
          <span className="text-xs text-text-muted">
            {period === "custom" ? `${customFrom || "..."} — ${customTo || "..."}` : period !== "all" ? periodLabels[period] : "Все время"}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                {(
                  [
                    ["date", "Дата"],
                    ["amountUsd", "Сумма $"],
                    ["amountRub", "Сумма ₽"],
                    ["rate", "Курс"],
                  ] as [SortField, string][]
                ).map(([field, label]) => (
                  <th
                    key={field}
                    onClick={() => toggleSort(field)}
                    className="text-left text-xs text-text-secondary font-medium py-2.5 px-3 cursor-pointer hover:text-text-primary transition-colors select-none"
                  >
                    <span className="flex items-center gap-1">
                      {label}
                      {sortField === field && (
                        <span className="text-accent text-[10px]">
                          {sortDir === "asc" ? "↑" : "↓"}
                        </span>
                      )}
                    </span>
                  </th>
                ))}
                <th className="text-left text-xs text-text-secondary font-medium py-2.5 px-3">
                  Тип
                </th>
                <th className="text-right text-xs text-text-secondary font-medium py-2.5 px-3 w-20">
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t, i) => (
                <motion.tr
                  key={t.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.01 }}
                  className="border-b border-border/50 hover:bg-bg-surface-hover transition-colors group"
                >
                  <td className="py-2.5 px-3 text-xs text-text-secondary font-mono">
                    {t.date}
                  </td>
                  <td className="py-2.5 px-3 text-xs font-mono text-neon-cyan">
                    ${formatNumber(t.amountUsd)}
                  </td>
                  <td className="py-2.5 px-3 text-xs font-mono text-neon-green">
                    ₽{formatNumber(t.amountRub)}
                  </td>
                  <td className="py-2.5 px-3 text-xs font-mono text-text-primary">
                    ₽{t.rate.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={clsx(
                        "text-[10px] font-medium px-2 py-0.5 rounded-full",
                        t.type === "Вывод"
                          ? "bg-neon-green/10 text-neon-green"
                          : "bg-neon-amber/10 text-neon-amber",
                      )}
                    >
                      {t.type}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleEdit(t.id)}
                        className="p-1 rounded hover:bg-accent/10 text-text-muted hover:text-accent transition-colors"
                      >
                        <Pencil size={12} />
                      </button>
                      <button
                        onClick={() => handleDelete(t.id)}
                        className="p-1 rounded hover:bg-neon-red/10 text-text-muted hover:text-neon-red transition-colors"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
          <span className="text-xs text-text-muted">
            {filtered.length} операций
          </span>
          <div className="flex gap-4 text-xs font-mono">
            <span className="text-neon-cyan">
              ${formatNumber(Math.round(filtered.reduce((s, t) => s + (t.type === "Вывод" ? t.amountUsd : 0), 0)))}
            </span>
            <span className="text-neon-green">
              ₽{formatNumber(Math.round(filtered.reduce((s, t) => s + (t.type === "Вывод" ? t.amountRub : 0), 0)))}
            </span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
