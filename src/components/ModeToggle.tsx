"use client";

import clsx from "clsx";
import { useTheme, type BgMode } from "@/lib/theme";

const MODES: { id: BgMode; label: string }[] = [
  { id: "minimal", label: "Minimal" },
  { id: "glass",   label: "Liquid Glass" },
];

export default function ModeToggle() {
  const { mode, setMode } = useTheme();
  return (
    <div
      role="tablist"
      aria-label="Background style"
      className="fixed bottom-5 right-5 z-[100] flex p-1 rounded-full border border-white/12 shadow-[0_8px_24px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.08)] bg-[rgba(20,20,28,0.7)] backdrop-blur-md"
    >
      {MODES.map((m) => (
        <button
          key={m.id}
          type="button"
          role="tab"
          aria-selected={mode === m.id}
          onClick={() => setMode(m.id)}
          className={clsx(
            "px-3.5 py-[7px] rounded-full text-[11px] font-semibold uppercase tracking-[0.06em] transition-all",
            mode === m.id
              ? "bg-gradient-to-br from-white/15 to-white/5 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_8px_rgba(0,0,0,0.2)]"
              : "text-white/60 hover:text-white/90"
          )}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
