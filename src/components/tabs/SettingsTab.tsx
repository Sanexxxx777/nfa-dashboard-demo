"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Key, Bell, Palette, Globe, Loader2, Languages } from "lucide-react";
import clsx from "clsx";
import { useI18n, type Locale } from "@/lib/i18n";

interface ToggleState {
  telegramAlerts: boolean;
  highCpuAlert: boolean;
  botDownAlert: boolean;
  compactMode: boolean;
}

const DEFAULT_TOGGLES: ToggleState = {
  telegramAlerts: false,
  highCpuAlert: true,
  botDownAlert: true,
  compactMode: false,
};

function loadToggles(): ToggleState {
  if (typeof window === "undefined") return DEFAULT_TOGGLES;
  try {
    const saved = localStorage.getItem("nfa-settings");
    return saved ? { ...DEFAULT_TOGGLES, ...JSON.parse(saved) } : DEFAULT_TOGGLES;
  } catch {
    return DEFAULT_TOGGLES;
  }
}

export default function SettingsTab() {
  const [toggles, setToggles] = useState<ToggleState>(DEFAULT_TOGGLES);
  const [tgStatus, setTgStatus] = useState<"idle" | "testing" | "ok" | "error">("idle");
  const [mounted, setMounted] = useState(false);
  const { locale, setLocale, t } = useI18n();

  useEffect(() => {
    setToggles(loadToggles());
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem("nfa-settings", JSON.stringify(toggles));
    }
  }, [toggles, mounted]);

  const toggle = useCallback((key: keyof ToggleState) => {
    setToggles((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleTelegramToggle = async () => {
    if (!toggles.telegramAlerts) {
      setTgStatus("testing");
      try {
        const res = await fetch("/api/alerts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "test-telegram" }),
        });
        if (res.ok) {
          setTgStatus("ok");
          toggle("telegramAlerts");
        } else {
          setTgStatus("error");
        }
      } catch {
        setTgStatus("error");
      }
      setTimeout(() => setTgStatus("idle"), 3000);
    } else {
      toggle("telegramAlerts");
    }
  };

  const groups = [
    {
      title: "API Connections",
      icon: <Key size={14} />,
      items: [
        { label: "Anthropic Session Token", description: "For Claude usage tracking via console.anthropic.com", type: "input" as const, value: "Not configured" },
        { label: "OpenAI Session Token", description: "For ChatGPT usage tracking", type: "input" as const, value: "Not configured" },
        { label: "Server SSH Access", description: "Auto-detected from ~/.ssh/", type: "input" as const, value: "3 servers connected" },
      ],
    },
    {
      title: "Notifications",
      icon: <Bell size={14} />,
      items: [
        {
          label: "Telegram Alerts",
          description: tgStatus === "testing" ? "Sending test message..." : tgStatus === "ok" ? "Test sent! Check Telegram" : tgStatus === "error" ? "Failed to send test" : "Send critical alerts to Telegram",
          type: "toggle" as const,
          key: "telegramAlerts" as keyof ToggleState,
          customToggle: true,
        },
        { label: "High CPU Alert", description: "Alert when any server CPU > 80%", type: "toggle" as const, key: "highCpuAlert" as keyof ToggleState },
        { label: "Bot Down Alert", description: "Alert when a bot goes offline", type: "toggle" as const, key: "botDownAlert" as keyof ToggleState },
      ],
    },
    {
      title: "Display",
      icon: <Palette size={14} />,
      items: [
        { label: "Auto-refresh Interval", description: "How often to poll for new data", type: "select" as const, value: "30s" },
        { label: "Compact Mode", description: "Reduce spacing and card sizes", type: "toggle" as const, key: "compactMode" as keyof ToggleState },
      ],
    },
    {
      title: "Network",
      icon: <Globe size={14} />,
      items: [
        { label: "SSH Timeout", description: "Max wait time for server connections", type: "select" as const, value: "10s" },
      ],
    },
  ];

  const languageSection = (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 + groups.length * 0.08 }}
      className="glass gradient-border rounded-2xl overflow-hidden"
    >
      <div className="px-5 py-3 border-b border-border flex items-center gap-2">
        <Languages size={14} className="text-accent" />
        <h2 className="text-sm font-semibold text-text-primary">{t("settings.language")}</h2>
      </div>
      <div className="px-5 py-3.5 flex items-center justify-between">
        <div>
          <div className="text-sm text-text-primary">{locale === "ru" ? "Язык интерфейса" : "Interface Language"}</div>
          <div className="text-[10px] text-text-muted mt-0.5">{locale === "ru" ? "Переключить на English" : "Switch to Русский"}</div>
        </div>
        <div className="flex gap-1 glass rounded-lg p-0.5">
          {(["ru", "en"] as Locale[]).map((l) => (
            <button
              key={l}
              onClick={() => setLocale(l)}
              className={clsx(
                "px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200",
                locale === l ? "bg-accent/20 text-accent" : "text-text-muted hover:text-text-secondary",
              )}
            >
              {l === "ru" ? "RU" : "EN"}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">{t("settings.title")}</h1>
        <p className="text-sm text-text-secondary mt-1">{t("settings.subtitle")}</p>
      </div>

      {languageSection}

      {groups.map((group, gi) => (
        <motion.div
          key={group.title}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 + gi * 0.08 }}
          className="glass gradient-border rounded-2xl overflow-hidden"
        >
          <div className="px-5 py-3 border-b border-border flex items-center gap-2">
            <span className="text-accent">{group.icon}</span>
            <h2 className="text-sm font-semibold text-text-primary">{group.title}</h2>
          </div>
          <div className="divide-y divide-border/30">
            {group.items.map((item) => {
              const isToggle = item.type === "toggle" && "key" in item && item.key;
              const enabled = isToggle ? toggles[item.key!] : false;
              const isCustom = "customToggle" in item && item.customToggle;

              return (
                <div key={item.label} className="px-5 py-3.5 flex items-center justify-between hover:bg-bg-surface-hover/30 transition-colors">
                  <div>
                    <div className="text-sm text-text-primary">{item.label}</div>
                    <div className={clsx(
                      "text-[10px] mt-0.5",
                      tgStatus === "ok" && isCustom ? "text-neon-green" : tgStatus === "error" && isCustom ? "text-neon-red" : "text-text-muted",
                    )}>
                      {item.description}
                    </div>
                  </div>
                  {item.type === "toggle" && isToggle && (
                    <button
                      role="switch"
                      aria-checked={enabled}
                      aria-label={item.label}
                      aria-busy={tgStatus === "testing" && isCustom}
                      onClick={() => isCustom ? handleTelegramToggle() : toggle(item.key!)}
                      disabled={tgStatus === "testing"}
                      className={clsx(
                        "w-9 h-5 rounded-full relative transition-colors duration-200 shrink-0",
                        enabled ? "bg-accent" : "bg-bg-elevated",
                        tgStatus === "testing" && "opacity-50",
                      )}
                    >
                      {tgStatus === "testing" && isCustom ? (
                        <Loader2 size={10} className="absolute top-[5px] left-[5px] animate-spin text-text-muted" aria-hidden />
                      ) : (
                        <div
                          aria-hidden
                          className={clsx(
                            "w-3.5 h-3.5 rounded-full bg-white absolute top-[3px] transition-all duration-200",
                            enabled ? "left-[18px]" : "left-[3px]",
                          )}
                        />
                      )}
                    </button>
                  )}
                  {item.type === "input" && (
                    <span className="text-[10px] font-mono text-text-muted max-w-[180px] truncate">{item.value}</span>
                  )}
                  {item.type === "select" && (
                    <span className="text-[10px] font-mono text-accent bg-accent/10 px-2 py-0.5 rounded-lg">{item.value}</span>
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}
