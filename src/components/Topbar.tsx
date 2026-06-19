"use client";

import { Search } from "lucide-react";
import NotificationsBell from "./NotificationsBell";
import ProfileMenu from "./ProfileMenu";

interface TopbarProps {
  breadcrumb?: string[];
  title: string;
  userInitials?: string;
}

export default function Topbar({
  breadcrumb = ["Pages", "Dashboard"],
  title,
  userInitials = "AK",
}: TopbarProps) {
  return (
    <header className="flex items-start justify-between gap-6 mb-6">
      <div className="min-w-0">
        <div className="text-[11px] font-medium text-text-muted mb-1.5 tracking-[0.06em]">
          {breadcrumb.join(" / ")}
        </div>
        <h1
          className="nfa-title-gradient text-[26px] font-semibold leading-tight m-0"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-3 shrink-0 mt-1">
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden />
          <input
            type="search"
            aria-label="Search dashboard"
            placeholder="Search…"
            disabled
            title="Search coming soon"
            className="nfa-search h-9 w-[260px] pl-9 pr-3 rounded-lg text-[13px] placeholder:text-text-muted focus:outline-none focus:border-accent/40 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          />
        </div>
        <NotificationsBell />
        <ProfileMenu initials={userInitials} />
      </div>
    </header>
  );
}
