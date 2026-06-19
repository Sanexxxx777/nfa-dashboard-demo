"use client";

import { motion } from "framer-motion";

interface Item {
  label: string;
  percent: number;
}

interface ProjectCompletionProps {
  title?: string;
  items: Item[];
}

export default function ProjectCompletion({ title = "Project Completion", items }: ProjectCompletionProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
      className="nfa-panel p-5"
    >
      <h2
        className="text-[16px] font-semibold text-text-primary m-0 mb-4"
        style={{ fontFamily: "Playfair Display, Georgia, serif" }}
      >
        {title}
      </h2>
      <div className="flex flex-col gap-3.5">
        {items.map((item, i) => (
          <div
            key={item.label}
            className="grid items-center gap-3 text-[12px]"
            style={{ gridTemplateColumns: "100px 1fr 40px" }}
          >
            <span className="text-text-secondary truncate">{item.label}</span>
            <div className="h-2 rounded-full bg-white/[0.08] overflow-hidden relative">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, Math.max(0, item.percent))}%` }}
                transition={{ delay: 0.4 + i * 0.08, duration: 0.9, ease: [0.4, 0, 0.2, 1] }}
                className="h-full nfa-progress-fill rounded-full"
              />
            </div>
            <span className="text-[11px] text-text-primary tabular-nums text-right font-mono">
              {item.percent}%
            </span>
          </div>
        ))}
      </div>
    </motion.section>
  );
}
