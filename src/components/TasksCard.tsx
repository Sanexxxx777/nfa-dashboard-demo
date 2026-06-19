"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Check, MoreHorizontal, X, Filter, Plus, Trash2, Loader2 } from "lucide-react";
import { useEffect, useRef, useState, useCallback } from "react";
import clsx from "clsx";
import type { Task, TaskCategory, TaskPriority } from "@/data/tasks";

const CATEGORY_COLORS: Record<TaskCategory, string> = {
  bots: "text-neon-cyan",
  mm: "text-accent",
  infra: "text-neon-amber",
  pnl: "text-neon-green",
  security: "text-neon-red",
  other: "text-text-muted",
};

const PRIORITY_DOT: Record<string, string> = {
  critical: "bg-neon-red",
  high: "bg-accent",
  normal: "bg-neon-cyan",
  low: "bg-text-muted",
};

const PRIORITIES: TaskPriority[] = ["critical", "high", "normal", "low"];
const CATEGORIES: TaskCategory[] = ["bots", "mm", "infra", "pnl", "security", "other"];

interface TasksCardProps {
  title?: string;
}

export default function TasksCard({ title = "Tasks" }: TasksCardProps) {
  const [items, setItems] = useState<Task[]>([]);
  const [showAll, setShowAll] = useState(false);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const [filter, setFilter] = useState<"all" | "open" | "done">("open");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newPriority, setNewPriority] = useState<TaskPriority>("normal");
  const [newCategory, setNewCategory] = useState<TaskCategory>("other");

  const reload = useCallback(async () => {
    try {
      const res = await fetch("/api/tasks");
      if (res.ok) setItems(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const toggle = async (id: string) => {
    const t = items.find((x) => x.id === id);
    if (!t) return;
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));
    try {
      await fetch("/api/tasks", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, done: !t.done }),
      });
    } catch {
      reload();
    }
  };

  const addTask = async () => {
    if (!newLabel.trim()) return;
    setSaving(true);
    try {
      await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: newLabel.trim(), priority: newPriority, category: newCategory }),
      });
      setNewLabel("");
      await reload();
    } finally {
      setSaving(false);
    }
  };

  const deleteTask = async (id: string) => {
    setSaving(true);
    try {
      await fetch("/api/tasks", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      await reload();
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (!showAll) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setShowAll(false);
    document.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = "";
    };
  }, [showAll]);

  const total = items.length;
  const open = items.filter((t) => !t.done).length;
  const done = total - open;
  const critical = items.filter((t) => !t.done && t.priority === "critical").length;

  const preview = items.filter((t) => !t.done).slice(0, 5);

  const filtered = items.filter((t) =>
    filter === "all" ? true : filter === "open" ? !t.done : t.done
  );

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.42, duration: 0.5 }}
        className="nfa-panel p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h3
              className="text-[16px] font-semibold text-text-primary leading-none"
              style={{ fontFamily: "Playfair Display, Georgia, serif" }}
            >
              {title}
            </h3>
            <span className="text-[10px] text-text-muted font-mono">
              {open}/{total}
            </span>
            {(loading || saving) && <Loader2 size={11} className="text-text-muted animate-spin" />}
          </div>
          <button
            type="button"
            onClick={() => setShowAll(true)}
            aria-label="Open all tasks"
            className="w-6 h-6 rounded-md flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-white/5 transition-colors"
          >
            <MoreHorizontal size={14} />
          </button>
        </div>
        <div className="space-y-2.5">
          {preview.map((t, i) => (
            <motion.button
              key={t.id}
              type="button"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.48 + i * 0.05, duration: 0.3 }}
              onClick={() => toggle(t.id)}
              className="w-full flex items-center gap-3 text-left group"
            >
              <span
                className={clsx(
                  "w-[18px] h-[18px] rounded-md border flex items-center justify-center shrink-0 transition-all",
                  t.done
                    ? "bg-accent border-accent"
                    : "border-border-active group-hover:border-accent/50"
                )}
              >
                {t.done && <Check size={11} strokeWidth={3} className="text-bg-primary" />}
              </span>
              <span
                className={clsx(
                  "w-1.5 h-1.5 rounded-full shrink-0",
                  PRIORITY_DOT[t.priority ?? "normal"]
                )}
              />
              <span
                className={clsx(
                  "text-sm transition-colors truncate",
                  t.done ? "text-text-muted line-through" : "text-text-primary"
                )}
              >
                {t.label}
              </span>
            </motion.button>
          ))}
          {!loading && preview.length === 0 && (
            <div className="text-xs text-text-muted py-3 text-center">All done — nice 🎯</div>
          )}
        </div>
      </motion.div>

      <AnimatePresence>
        {showAll && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[300] flex items-start justify-center pt-24 pb-10 px-4"
            onClick={() => setShowAll(false)}
          >
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div
              ref={modalRef}
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl rounded-2xl border border-white/15 overflow-hidden"
              style={{
                background: "#16161c",
                backgroundImage: "linear-gradient(180deg, rgba(255,255,255,0.04), transparent 60%)",
                boxShadow: "0 30px 60px -12px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.06)",
              }}
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
                <div>
                  <h2
                    className="text-[18px] font-semibold text-text-primary m-0"
                    style={{ fontFamily: "Playfair Display, Georgia, serif" }}
                  >
                    All Tasks
                  </h2>
                  <div className="text-[11px] text-text-muted mt-0.5 font-mono">
                    {open} open · {done} done · {critical} critical
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAll(false)}
                  aria-label="Close"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-white/5"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="px-6 py-3 border-b border-white/10 space-y-2.5">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addTask()}
                    placeholder="New task..."
                    className="flex-1 px-3 py-1.5 rounded-md bg-bg-elevated border border-border text-text-primary text-xs focus:border-accent/50 focus:outline-none transition-colors"
                  />
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as TaskPriority)}
                    className="px-2 py-1.5 rounded-md bg-bg-elevated border border-border text-text-primary text-xs focus:border-accent/50 focus:outline-none"
                  >
                    {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as TaskCategory)}
                    className="px-2 py-1.5 rounded-md bg-bg-elevated border border-border text-text-primary text-xs focus:border-accent/50 focus:outline-none"
                  >
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <button
                    type="button"
                    onClick={addTask}
                    disabled={!newLabel.trim() || saving}
                    className="p-1.5 rounded-md bg-accent/15 text-accent hover:bg-accent/25 disabled:opacity-40 disabled:cursor-not-allowed transition-colors border border-accent/20"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <Filter size={12} className="text-text-muted" />
                  {(["open", "done", "all"] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFilter(f)}
                      className={clsx(
                        "px-3 py-1 rounded-md text-[11px] font-medium uppercase tracking-wider transition-colors",
                        filter === f
                          ? "bg-white/10 text-text-primary"
                          : "text-text-secondary hover:bg-white/5 hover:text-text-primary"
                      )}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="max-h-[60vh] overflow-y-auto py-2">
                {filtered.map((t) => (
                  <div
                    key={t.id}
                    className="w-full flex items-start gap-3 px-6 py-2.5 hover:bg-white/5 transition-colors border-b border-white/5 last:border-0 group"
                  >
                    <button
                      type="button"
                      onClick={() => toggle(t.id)}
                      className={clsx(
                        "w-[18px] h-[18px] rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-all",
                        t.done
                          ? "bg-accent border-accent"
                          : "border-border-active hover:border-accent/50"
                      )}
                    >
                      {t.done && <Check size={11} strokeWidth={3} className="text-bg-primary" />}
                    </button>
                    <span
                      className={clsx(
                        "w-1.5 h-1.5 rounded-full shrink-0 mt-[9px]",
                        PRIORITY_DOT[t.priority ?? "normal"]
                      )}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={clsx(
                            "text-sm transition-colors",
                            t.done ? "text-text-muted line-through" : "text-text-primary"
                          )}
                        >
                          {t.label}
                        </span>
                        {t.category && (
                          <span
                            className={clsx(
                              "text-[9px] uppercase tracking-wider font-mono",
                              CATEGORY_COLORS[t.category]
                            )}
                          >
                            {t.category}
                          </span>
                        )}
                      </div>
                      {t.note && (
                        <div className="text-[11px] text-text-muted mt-0.5 leading-snug">
                          {t.note}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteTask(t.id)}
                      aria-label="Delete task"
                      className="opacity-0 group-hover:opacity-100 p-1 rounded text-text-muted hover:text-neon-red hover:bg-neon-red/10 transition-all"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
                {filtered.length === 0 && !loading && (
                  <div className="px-6 py-10 text-center text-text-muted text-sm">
                    Nothing here.
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
