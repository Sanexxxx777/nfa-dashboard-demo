"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Globe, LogOut, Settings2 } from "lucide-react";
import clsx from "clsx";
import { useI18n, type Locale } from "@/lib/i18n";

interface ProfileMenuProps {
  initials?: string;
}

const LANGS: { id: Locale; label: string; flag: string }[] = [
  { id: "ru", label: "Русский", flag: "🇷🇺" },
  { id: "en", label: "English", flag: "🇬🇧" },
];

export default function ProfileMenu({ initials = "AK" }: ProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const { locale, setLocale } = useI18n();
  const ref = useRef<HTMLDivElement | null>(null);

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

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Profile menu"
        className="w-9 h-9 rounded-full flex items-center justify-center font-semibold text-[12px] font-mono border border-border hover:border-border-active transition-colors shadow-sm"
        style={{
          background: "linear-gradient(135deg, #3a2a1e, #1e1a15)",
          color: "var(--color-accent)",
        }}
      >
        {initials}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
            className="absolute right-0 top-[calc(100%+10px)] w-64 rounded-xl border border-white/15 overflow-hidden z-[200]"
            style={{
              background: "#16161c",
              backgroundImage:
                "linear-gradient(180deg, rgba(255,255,255,0.04), transparent 60%)",
              boxShadow:
                "0 20px 40px -12px rgba(0,0,0,0.7), 0 2px 8px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)",
            }}
          >
            <div className="px-4 py-3 border-b border-white/10 flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-[12px] font-semibold font-mono"
                style={{
                  background: "linear-gradient(135deg, #3a2a1e, #1e1a15)",
                  color: "var(--color-accent)",
                }}
              >
                {initials}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-medium text-text-primary">Demo User</div>
                <div className="text-[11px] text-text-muted">Admin</div>
              </div>
            </div>

            <div className="py-1">
              <div className="px-3 py-2 flex items-center gap-2 text-[10px] uppercase tracking-[0.12em] text-text-muted">
                <Globe size={11} />
                Language
              </div>
              {LANGS.map((l) => (
                <button
                  key={l.id}
                  role="menuitemradio"
                  aria-checked={locale === l.id}
                  type="button"
                  onClick={() => {
                    setLocale(l.id);
                    setOpen(false);
                  }}
                  className={clsx(
                    "w-full flex items-center justify-between gap-3 px-4 py-2 text-sm transition-colors",
                    locale === l.id
                      ? "bg-white/5 text-text-primary"
                      : "text-text-secondary hover:bg-white/5 hover:text-text-primary"
                  )}
                >
                  <span className="flex items-center gap-3">
                    <span className="text-base leading-none">{l.flag}</span>
                    <span>{l.label}</span>
                  </span>
                  {locale === l.id && <Check size={14} className="text-accent" />}
                </button>
              ))}
            </div>

            <div className="py-1 border-t border-white/10">
              <button
                role="menuitem"
                type="button"
                className="w-full flex items-center gap-3 px-4 py-2 text-sm text-text-secondary hover:bg-white/5 hover:text-text-primary transition-colors"
              >
                <Settings2 size={14} />
                Settings
              </button>
              <button
                role="menuitem"
                type="button"
                className="w-full flex items-center gap-3 px-4 py-2 text-sm text-text-secondary hover:bg-white/5 hover:text-neon-red transition-colors"
              >
                <LogOut size={14} />
                Sign out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
