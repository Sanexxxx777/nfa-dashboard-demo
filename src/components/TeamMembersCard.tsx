"use client";

import { motion } from "framer-motion";
import { Plus, MoreVertical } from "lucide-react";

interface Member {
  initials: string;
  name: string;
  role: string;
}

interface TeamMembersCardProps {
  title?: string;
  members: Member[];
}

export default function TeamMembersCard({ title = "Team members", members }: TeamMembersCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.36, duration: 0.5 }}
      className="bg-bg-glass border border-border backdrop-blur-xl rounded-2xl p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <h3
          className="text-base font-medium text-text-primary"
          style={{ fontFamily: "Playfair Display, Georgia, serif" }}
        >
          {title}
        </h3>
        <button
          type="button"
          aria-label="Add member"
          className="w-6 h-6 rounded-md flex items-center justify-center text-text-muted hover:text-text-secondary hover:bg-bg-surface-hover transition-colors"
        >
          <Plus size={14} />
        </button>
      </div>
      <div className="space-y-2">
        {members.map((m, i) => (
          <motion.div
            key={m.name}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.42 + i * 0.06, duration: 0.3 }}
            className="flex items-center gap-3 p-2.5 rounded-xl bg-bg-surface/50 border border-border hover:border-border-active transition-colors"
          >
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent/30 to-accent-dark/20 border border-accent/20 flex items-center justify-center text-accent text-xs font-semibold tracking-wider shrink-0">
              {m.initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium text-text-primary truncate">{m.name}</div>
              <div className="text-[11px] text-text-muted truncate">{m.role}</div>
            </div>
            <button
              type="button"
              aria-label="Actions"
              className="w-6 h-6 rounded-md flex items-center justify-center text-text-muted hover:text-text-secondary"
            >
              <MoreVertical size={12} />
            </button>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
