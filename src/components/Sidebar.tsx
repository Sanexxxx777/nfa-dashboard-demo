"use client";

import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Server,
  Bot,
  Bell,
  Settings,
  Wallet,
  LogOut,
  Sparkles,
} from "lucide-react";
import clsx from "clsx";
import { useI18n } from "@/lib/i18n";

export type TabId = "overview" | "finance" | "subs" | "servers" | "bots" | "alerts" | "settings";

interface SidebarProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const tabDefs: { id: TabId; labelKey: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", labelKey: "nav.overview", icon: LayoutDashboard },
  { id: "finance", labelKey: "nav.finance", icon: Wallet },
  { id: "subs", labelKey: "nav.subs", icon: Sparkles },
  { id: "servers", labelKey: "nav.servers", icon: Server },
  { id: "bots", labelKey: "nav.bots", icon: Bot },
  { id: "alerts", labelKey: "nav.alerts", icon: Bell },
  { id: "settings", labelKey: "nav.settings", icon: Settings },
];

export default function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const { t } = useI18n();
  return (
    <aside className="nfa-sidebar sticky top-0 h-screen w-[220px] shrink-0 p-6 flex flex-col">
      <div className="flex items-center gap-2.5 px-2 pb-5">
        <div
          aria-hidden
          className="w-[26px] h-[26px] rounded-md grid place-items-center shrink-0 font-bold text-[9px] tracking-[0.06em]"
          style={{
            background: "linear-gradient(135deg, var(--product-accent), var(--product-accent-active))",
            color: "var(--fg-on-accent)",
          }}
        >
          NFA
        </div>
        <span
          className="text-[17px] font-semibold text-text-primary leading-none"
          style={{ fontFamily: "Playfair Display, Georgia, serif", letterSpacing: "-0.01em" }}
        >
          NFA Suite
        </span>
      </div>

      <nav aria-label="Primary" className="flex-1 flex flex-col gap-[2px]">
        {tabDefs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              aria-current={isActive ? "page" : undefined}
              className={clsx(
                "relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-200 text-left",
                isActive
                  ? "text-text-primary bg-white/[0.06] border border-white/10"
                  : "text-text-secondary border border-transparent hover:text-text-primary hover:bg-white/[0.04]"
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="sidebar-active-dot"
                  aria-hidden
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-full"
                  style={{
                    background: "var(--product-accent)",
                    boxShadow: "0 0 8px var(--product-accent-glow)",
                  }}
                  transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                />
              )}
              <Icon size={16} className="shrink-0" aria-hidden />
              <span>{t(tab.labelKey as Parameters<typeof t>[0])}</span>
            </button>
          );
        })}
      </nav>

      <div className="pt-3 border-t border-white/10 flex flex-col gap-[2px]">
        <button
          type="button"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] text-text-secondary hover:text-neon-red hover:bg-white/[0.04] transition-colors"
        >
          <LogOut size={16} />
          Log Out
        </button>
      </div>
    </aside>
  );
}
