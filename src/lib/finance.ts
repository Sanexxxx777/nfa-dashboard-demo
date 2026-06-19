import fs from "fs";
import path from "path";
import { randomBytes } from "crypto";

const DATA_DIR = path.join(process.cwd(), "data");
const FINANCE_FILE = path.join(DATA_DIR, "finance.json");

export interface Transaction {
  id: string;
  date: string;
  amountUsd: number;
  amountRub: number;
  rate: number;
  type: "Вывод" | "Ввод";
}

// Demo seed — generic sample transactions, not real financial data.
const SEED: Omit<Transaction, "id">[] = [
  { date: "10.01.2025", amountUsd: 100.0,  amountRub: 9000,  rate: 90.0, type: "Вывод" },
  { date: "05.02.2025", amountUsd: 250.0,  amountRub: 22500, rate: 90.0, type: "Вывод" },
  { date: "20.02.2025", amountUsd: 50.0,   amountRub: 4500,  rate: 90.0, type: "Ввод"  },
  { date: "12.03.2025", amountUsd: 500.0,  amountRub: 45000, rate: 90.0, type: "Вывод" },
  { date: "01.04.2025", amountUsd: 1000.0, amountRub: 90000, rate: 90.0, type: "Вывод" },
  { date: "18.04.2025", amountUsd: 300.0,  amountRub: 27000, rate: 90.0, type: "Вывод" },
  { date: "09.05.2025", amountUsd: 750.0,  amountRub: 67500, rate: 90.0, type: "Вывод" },
  { date: "22.05.2025", amountUsd: 200.0,  amountRub: 18000, rate: 90.0, type: "Ввод"  },
  { date: "14.06.2025", amountUsd: 1200.0, amountRub: 108000, rate: 90.0, type: "Вывод" },
  { date: "03.07.2025", amountUsd: 400.0,  amountRub: 36000, rate: 90.0, type: "Вывод" },
];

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

export function loadTransactions(): Transaction[] {
  ensureDataDir();
  if (!fs.existsSync(FINANCE_FILE)) {
    const seeded: Transaction[] = SEED.map((t) => ({ ...t, id: generateId() }));
    atomicWrite(FINANCE_FILE, JSON.stringify(seeded, null, 2));
    return seeded;
  }
  try {
    return JSON.parse(fs.readFileSync(FINANCE_FILE, "utf-8"));
  } catch {
    return [];
  }
}

export function saveTransactions(list: Transaction[]): void {
  ensureDataDir();
  atomicWrite(FINANCE_FILE, JSON.stringify(list, null, 2));
}

export function validateTx(body: Partial<Transaction>): string | null {
  if (!body.date || !/^\d{2}\.\d{2}\.\d{4}$/.test(body.date)) return "date must be DD.MM.YYYY";
  if (!Number.isFinite(body.amountUsd) || (body.amountUsd as number) <= 0) return "amountUsd must be a positive number";
  if (!Number.isFinite(body.amountRub) || (body.amountRub as number) <= 0) return "amountRub must be a positive number";
  if (!Number.isFinite(body.rate) || (body.rate as number) <= 0) return "rate must be a positive number";
  if (body.type !== "Вывод" && body.type !== "Ввод") return "type must be Вывод or Ввод";
  return null;
}
