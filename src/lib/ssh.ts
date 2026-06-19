import { exec } from "child_process";

export interface ServerInfo {
  id: string;
  name: string;
  ip: string;
  host: string;
}

export const SERVERS: ServerInfo[] = [
  { id: "s1", name: "Server 1", ip: "0.0.0.0", host: process.env.SSH_SERVER_1 || "" },
  { id: "s2", name: "Server 2", ip: "0.0.0.0", host: process.env.SSH_SERVER_2 || "" },
  { id: "s3", name: "Server 3", ip: "0.0.0.0", host: process.env.SSH_SERVER_3 || "" },
];

export function sshExec(host: string, command: string, timeout = 10000): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!host) return reject(new Error("SSH host not configured"));
    const localHost = process.env.LOCAL_SSH_HOST || "";
    const isLocal = localHost && host === localHost;
    const finalCmd = isLocal
      ? `bash << 'REMOTEOF'\n${command}\nREMOTEOF`
      : `ssh -o ConnectTimeout=5 -o BatchMode=yes ${host} bash << 'REMOTEOF'\n${command}\nREMOTEOF`;
    exec(finalCmd, { timeout }, (err, stdout, stderr) => {
      if (err) reject(new Error(stderr?.split("\n")[0] || err.message));
      else resolve(stdout.trim());
    });
  });
}

// LRU-like cache with TTL and max size
const MAX_CACHE_SIZE = 20;
const cache = new Map<string, { data: unknown; ts: number }>();

export function getCached<T>(key: string, ttlMs: number): T | null {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.ts < ttlMs) return entry.data as T;
  if (entry) cache.delete(key); // expired — clean up
  return null;
}

export function setCache(key: string, data: unknown): void {
  // Evict oldest entries if cache is full
  if (cache.size >= MAX_CACHE_SIZE) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, { data, ts: Date.now() });
}
