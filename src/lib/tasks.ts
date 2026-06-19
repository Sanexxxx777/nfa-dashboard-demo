import fs from "fs";
import path from "path";
import { randomBytes } from "crypto";
import { tasks as seedTasks, type Task } from "@/data/tasks";

const DATA_DIR = path.join(process.cwd(), "data");
const TASKS_FILE = path.join(DATA_DIR, "tasks.json");

export type { Task } from "@/data/tasks";

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function atomicWrite(filePath: string, data: string): void {
  const tmp = filePath + ".tmp." + process.pid;
  fs.writeFileSync(tmp, data);
  fs.renameSync(tmp, filePath);
}

export function generateId(): string {
  return randomBytes(8).toString("hex");
}

export function loadTasks(): Task[] {
  ensureDataDir();
  if (!fs.existsSync(TASKS_FILE)) {
    atomicWrite(TASKS_FILE, JSON.stringify(seedTasks, null, 2));
    return seedTasks;
  }
  try {
    return JSON.parse(fs.readFileSync(TASKS_FILE, "utf-8"));
  } catch {
    return [];
  }
}

export function saveTasks(list: Task[]): void {
  ensureDataDir();
  atomicWrite(TASKS_FILE, JSON.stringify(list, null, 2));
}

export function validateTask(body: Partial<Task>): string | null {
  if (!body.label || typeof body.label !== "string" || body.label.trim().length === 0) return "label required";
  if (body.priority && !["critical", "high", "normal", "low"].includes(body.priority)) return "invalid priority";
  if (body.category && !["bots", "mm", "infra", "pnl", "security", "other"].includes(body.category)) return "invalid category";
  return null;
}
