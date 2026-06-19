"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Sidebar, { type TabId } from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import ModeToggle from "@/components/ModeToggle";
import OverviewTab from "@/components/tabs/OverviewTab";
import ServersTab from "@/components/tabs/ServersTab";
import BotsTab from "@/components/tabs/BotsTab";
import SettingsTab from "@/components/tabs/SettingsTab";
import AlertsTab from "@/components/tabs/AlertsTab";
import FinanceTab from "@/components/tabs/FinanceTab";
import SubsTab from "@/components/tabs/SubsTab";
import ErrorBoundary from "@/components/ErrorBoundary";

const tabComponents: Record<TabId, React.ComponentType> = {
  overview: OverviewTab,
  finance: FinanceTab,
  subs: SubsTab,
  servers: ServersTab,
  bots: BotsTab,
  alerts: AlertsTab,
  settings: SettingsTab,
};

const tabTitles: Record<TabId, { breadcrumb: string[]; title: string }> = {
  overview:  { breadcrumb: ["Pages", "Dashboard"], title: "Main Dashboard" },
  finance:   { breadcrumb: ["Pages", "Finance"], title: "P2P Finance" },
  subs:      { breadcrumb: ["Pages", "AI Subs"], title: "AI Subscriptions" },
  servers:   { breadcrumb: ["Pages", "Servers"], title: "Servers" },
  bots:      { breadcrumb: ["Pages", "Bots"], title: "Trading Bots" },
  alerts:    { breadcrumb: ["Pages", "Alerts"], title: "Price Alerts" },
  settings:  { breadcrumb: ["Pages", "Settings"], title: "Settings" },
};

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const ActiveComponent = tabComponents[activeTab];

  return (
    <div className="h-full flex relative" data-app-root>
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <main id="main-content" tabIndex={-1} className="flex-1 min-w-0 overflow-y-auto relative z-[1]">
        <div className="px-8 pt-7 pb-10 max-w-[1560px] mx-auto">
          <Topbar
            breadcrumb={tabTitles[activeTab].breadcrumb}
            title={tabTitles[activeTab].title}
            userInitials="AK"
          />
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <ErrorBoundary>
                <ActiveComponent />
              </ErrorBoundary>
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      <ModeToggle />
    </div>
  );
}
