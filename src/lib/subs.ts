import fs from "fs";
import path from "path";
import { randomBytes } from "crypto";

const DATA_DIR = path.join(process.cwd(), "data");
const SUBS_FILE = path.join(DATA_DIR, "subs.json");

export type SubCycle = "weekly" | "monthly" | "annual";
export type SubStatus = "active" | "trial" | "cancelled" | "paused";

export interface Subscription {
  id: string;
  service: string;
  plan?: string;
  priceUsd: number;
  cycle: SubCycle;
  lastPaid: string;       // YYYY-MM-DD
  nextRenewal?: string;   // YYYY-MM-DD — optional manual override; otherwise computed
  status: SubStatus;
  account?: string;
  note?: string;
  url?: string;
  createdAt: string;
  updatedAt: string;
}

const ALLOWED_CYCLES: SubCycle[] = ["weekly", "monthly", "annual"];
const ALLOWED_STATUSES: SubStatus[] = ["active", "trial", "cancelled", "paused"];

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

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

export function loadSubs(): Subscription[] {
  ensureDataDir();
  if (!fs.existsSync(SUBS_FILE)) {
    atomicWrite(SUBS_FILE, "[]");
    return [];
  }
  try {
    const list = JSON.parse(fs.readFileSync(SUBS_FILE, "utf-8"));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveSubs(list: Subscription[]): void {
  ensureDataDir();
  atomicWrite(SUBS_FILE, JSON.stringify(list, null, 2));
}

function isValidDate(s: unknown): s is string {
  if (typeof s !== "string" || !ISO_DATE.test(s)) return false;
  const d = new Date(s);
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

export function validateSub(body: Partial<Subscription>): string | null {
  if (!body.service || typeof body.service !== "string" || !body.service.trim()) return "service required";
  if (body.service.length > 200) return "service too long";
  if (body.plan !== undefined && (typeof body.plan !== "string" || body.plan.length > 100)) return "plan invalid";
  const p = Number(body.priceUsd);
  if (!Number.isFinite(p) || p <= 0 || p > 100000) return "priceUsd must be 0 < price <= 100000";
  if (!body.cycle || !ALLOWED_CYCLES.includes(body.cycle as SubCycle)) return "cycle must be weekly/monthly/annual";
  if (!body.status || !ALLOWED_STATUSES.includes(body.status as SubStatus)) return "status must be active/trial/cancelled/paused";
  if (!isValidDate(body.lastPaid)) return "lastPaid must be YYYY-MM-DD";
  if (body.nextRenewal !== undefined && body.nextRenewal !== "" && !isValidDate(body.nextRenewal)) return "nextRenewal must be YYYY-MM-DD or empty";
  if (body.account !== undefined && (typeof body.account !== "string" || body.account.length > 200)) return "account invalid";
  if (body.note !== undefined && (typeof body.note !== "string" || body.note.length > 500)) return "note too long";
  if (body.url !== undefined && body.url !== "" && typeof body.url === "string") {
    if (body.url.length > 500) return "url too long";
    try { new URL(body.url); } catch { return "url invalid"; }
  }
  return null;
}

export function computeRenewal(lastPaid: string, cycle: SubCycle): string {
  const d = new Date(lastPaid + "T00:00:00Z");
  if (cycle === "weekly") d.setUTCDate(d.getUTCDate() + 7);
  else if (cycle === "monthly") d.setUTCMonth(d.getUTCMonth() + 1);
  else if (cycle === "annual") d.setUTCFullYear(d.getUTCFullYear() + 1);
  return d.toISOString().slice(0, 10);
}

export function effectiveRenewal(s: Subscription): string {
  return s.nextRenewal && ISO_DATE.test(s.nextRenewal) ? s.nextRenewal : computeRenewal(s.lastPaid, s.cycle);
}

export function monthlyBurn(s: Subscription): number {
  if (s.status !== "active" && s.status !== "trial") return 0;
  if (s.cycle === "monthly") return s.priceUsd;
  if (s.cycle === "annual") return s.priceUsd / 12;
  if (s.cycle === "weekly") return s.priceUsd * (52 / 12);
  return 0;
}

export function daysUntil(dateIso: string): number {
  const target = new Date(dateIso + "T00:00:00Z").getTime();
  const now = Date.now();
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
}
