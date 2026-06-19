"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";

export type Locale = "ru" | "en";

const translations = {
  // Sidebar
  "nav.overview": { ru: "Обзор", en: "Overview" },
  "nav.finance": { ru: "P2P Финансы", en: "P2P Finance" },
  "nav.subs": { ru: "AI Подписки", en: "AI Subs" },
  "nav.servers": { ru: "Серверы", en: "Servers" },
  "nav.bots": { ru: "Торговые боты", en: "Trading Bots" },
  "nav.alerts": { ru: "Алерты", en: "Alerts" },
  "nav.settings": { ru: "Настройки", en: "Settings" },

  // Overview
  "overview.title": { ru: "Панель управления", en: "Dashboard" },
  "overview.subtitle": { ru: "Обзор системы — live данные", en: "System overview — live data" },
  "overview.totalPnl": { ru: "Общий PnL", en: "Total PnL" },
  "overview.activeBots": { ru: "Активные боты", en: "Active Bots" },
  "overview.avgLoad": { ru: "Средняя нагрузка", en: "Avg Server Load" },
  "overview.serverLoad": { ru: "Нагрузка серверов", en: "Server Load" },
  "overview.botStatus": { ru: "Статус ботов", en: "Bot Status" },
  "overview.activeAlerts": { ru: "Активные алерты", en: "Active Alerts" },
  "overview.paused": { ru: "на паузе", en: "paused" },
  "overview.servers": { ru: "серверов", en: "servers" },
  "overview.processes": { ru: "процессов", en: "processes" },

  // Servers
  "servers.title": { ru: "Серверы", en: "Servers" },
  "servers.subtitle": { ru: "Мониторинг инфраструктуры в реальном времени", en: "Live infrastructure monitoring" },
  "servers.refresh": { ru: "Обновить", en: "Refresh" },
  "servers.processes": { ru: "Процессы", en: "Processes" },

  // Bots
  "bots.title": { ru: "Торговые боты", en: "Trading Bots" },
  "bots.subtitle": { ru: "Производительность торговых ботов (демо)", en: "Trading bot performance (demo data)" },
  "bots.totalPnl": { ru: "Общий PnL", en: "Total PnL" },
  "bots.totalTrades": { ru: "Всего сделок", en: "Total Trades" },
  "bots.winRate": { ru: "Винрейт", en: "Win Rate" },
  "bots.bestBot": { ru: "Лучший бот", en: "Best Bot" },
  "bots.reviewNeeded": { ru: "— требуется проверка", en: "— review needed" },
  "bots.winsLosses": { ru: "Победы / Поражения", en: "Wins / Losses" },
  "bots.avgPnl": { ru: "Сред. PnL/сделку", en: "Avg PnL/trade" },
  "bots.bestWorst": { ru: "Лучшая / Худшая", en: "Best / Worst" },
  "bots.dailyPnl": { ru: "PnL по дням (14д)", en: "Daily PnL (last 14d)" },
  "bots.byCoin": { ru: "По монетам", en: "By Coin" },
  "bots.bots": { ru: "ботов", en: "bots" },
  "bots.trades": { ru: "сделок", en: "trades" },

  // Alerts
  "alerts.title": { ru: "Алерты цен", en: "Price Alerts" },
  "alerts.subtitle": { ru: "Акции, сырьё и крипто — уведомления в Telegram", en: "Stocks, commodities & crypto — Telegram notifications" },
  "alerts.new": { ru: "Новый алерт", en: "New Alert" },
  "alerts.noActive": { ru: "Нет активных алертов", en: "No active alerts" },
  "alerts.createHint": { ru: "Создайте алерт для уведомлений в Telegram", en: "Create one to get Telegram notifications on price crosses" },

  // Finance
  "finance.title": { ru: "P2P Финансы", en: "P2P Finance" },
  "finance.subtitle": { ru: "Аналитика выводов с криптовалюты", en: "Crypto withdrawal analytics" },
  "finance.totalRub": { ru: "Всего выведено ₽", en: "Total withdrawn ₽" },
  "finance.totalUsd": { ru: "Всего выведено $", en: "Total withdrawn $" },
  "finance.avgRate": { ru: "Средний курс", en: "Average rate" },
  "finance.lastRate": { ru: "Последний курс", en: "Last rate" },
  "finance.monthly": { ru: "Выводы по месяцам (₽)", en: "Monthly withdrawals (₽)" },
  "finance.byYear": { ru: "По годам", en: "By year" },
  "finance.rateTrend": { ru: "Динамика курса USDT/RUB", en: "USDT/RUB rate trend" },
  "finance.allOps": { ru: "Все операции", en: "All operations" },
  "finance.add": { ru: "Добавить", en: "Add" },
  "finance.newOp": { ru: "Новая операция", en: "New operation" },
  "finance.editOp": { ru: "Редактировать операцию", en: "Edit operation" },
  "finance.apply": { ru: "Применить", en: "Apply" },
  "finance.customPeriod": { ru: "Кастомный период", en: "Custom period" },
  "finance.allTime": { ru: "Всё время", en: "All time" },
  "finance.ops": { ru: "операций", en: "operations" },
  "finance.withdrawal": { ru: "Вывод", en: "Withdrawal" },
  "finance.deposit": { ru: "Ввод", en: "Deposit" },
  "finance.rubles": { ru: "Рубли", en: "Rubles" },
  "finance.dollars": { ru: "Доллары", en: "Dollars" },
  "finance.per1usdt": { ru: "за 1 USDT", en: "per 1 USDT" },
  "finance.min": { ru: "Мин", en: "Min" },
  "finance.max": { ru: "Макс", en: "Max" },
  "finance.date": { ru: "Дата", en: "Date" },
  "finance.type": { ru: "Тип", en: "Type" },
  "finance.rate": { ru: "Курс", en: "Rate" },

  // Settings
  "settings.title": { ru: "Настройки", en: "Settings" },
  "settings.subtitle": { ru: "Конфигурация подключений и настроек", en: "Configure connections & preferences" },
  "settings.apiConn": { ru: "API подключения", en: "API Connections" },
  "settings.notifications": { ru: "Уведомления", en: "Notifications" },
  "settings.display": { ru: "Отображение", en: "Display" },
  "settings.network": { ru: "Сеть", en: "Network" },
  "settings.language": { ru: "Язык", en: "Language" },
  "settings.tgAlerts": { ru: "Telegram алерты", en: "Telegram Alerts" },
  "settings.tgDesc": { ru: "Отправлять критические алерты в Telegram", en: "Send critical alerts to Telegram" },
  "settings.tgTesting": { ru: "Отправка тестового сообщения...", en: "Sending test message..." },
  "settings.tgOk": { ru: "Тест отправлен! Проверьте Telegram", en: "Test sent! Check Telegram" },
  "settings.tgFail": { ru: "Ошибка отправки", en: "Failed to send test" },
  "settings.highCpu": { ru: "Алерт CPU", en: "High CPU Alert" },
  "settings.highCpuDesc": { ru: "Алерт при CPU сервера > 80%", en: "Alert when any server CPU > 80%" },
  "settings.botDown": { ru: "Бот упал", en: "Bot Down Alert" },
  "settings.botDownDesc": { ru: "Алерт при падении бота", en: "Alert when a bot goes offline" },
  "settings.autoRefresh": { ru: "Интервал обновления", en: "Auto-refresh Interval" },
  "settings.autoRefreshDesc": { ru: "Как часто опрашивать данные", en: "How often to poll for new data" },
  "settings.compact": { ru: "Компактный режим", en: "Compact Mode" },
  "settings.compactDesc": { ru: "Уменьшить отступы и размеры", en: "Reduce spacing and card sizes" },
  "settings.sshTimeout": { ru: "SSH таймаут", en: "SSH Timeout" },
  "settings.sshTimeoutDesc": { ru: "Макс. ожидание подключения к серверу", en: "Max wait time for server connections" },

  // Common
  "common.allTime": { ru: "Всё время", en: "All time" },
  "common.loading": { ru: "Загрузка...", en: "Loading..." },
  "common.noData": { ru: "Нет данных", en: "No data" },
} as const;

type TranslationKey = keyof typeof translations;

interface I18nContextType {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: TranslationKey) => string;
}

const I18nContext = createContext<I18nContextType>({
  locale: "ru",
  setLocale: () => {},
  t: (key) => key,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("ru");

  useEffect(() => {
    const saved = localStorage.getItem("nfa-locale") as Locale | null;
    if (saved && (saved === "ru" || saved === "en")) setLocaleState(saved);
  }, []);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    localStorage.setItem("nfa-locale", l);
  }, []);

  const t = useCallback((key: TranslationKey): string => {
    const entry = translations[key];
    return entry ? entry[locale] : key;
  }, [locale]);

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
