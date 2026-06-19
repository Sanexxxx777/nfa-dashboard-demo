export type TaskPriority = "critical" | "high" | "normal" | "low";
export type TaskCategory = "bots" | "mm" | "infra" | "pnl" | "security" | "other";

export interface Task {
  id: string;
  label: string;
  done: boolean;
  priority?: TaskPriority;
  category?: TaskCategory;
  note?: string;
}

// Demo seed tasks — generic placeholders, no real data.
export const tasks: Task[] = [
  { id: "t1", label: "Review Bot Alpha win-rate over last 7 days", done: false, priority: "high", category: "bots" },
  { id: "t2", label: "Investigate Bot Beta drawdown", done: false, priority: "critical", category: "bots", note: "Negative PnL trend this week" },
  { id: "t3", label: "Rotate API keys", done: false, priority: "high", category: "security" },
  { id: "t4", label: "Tune market-making spread parameters", done: false, priority: "normal", category: "mm" },
  { id: "t5", label: "Reconcile PnL with on-chain balances", done: false, priority: "normal", category: "pnl" },
  { id: "t6", label: "Upgrade Server 2 disk capacity", done: false, priority: "low", category: "infra" },
  { id: "t7", label: "Write deployment runbook", done: true, priority: "normal", category: "other" },
  { id: "t8", label: "Set up daily backup cron", done: true, priority: "normal", category: "infra" },
];
