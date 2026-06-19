"use client";

import { motion } from "framer-motion";
import { Server, Cpu, HardDrive, MemoryStick, Clock, Activity, RefreshCw, Loader2, AlertTriangle } from "lucide-react";
import ProgressBar from "../ProgressBar";
import StatusDot from "../StatusDot";
import { SkeletonCard } from "../Skeleton";
import EmptyState from "../EmptyState";
import { useFetch } from "@/lib/hooks";
import { utilizationColor, colorVar } from "@/lib/thresholds";

interface ProcessInfo {
  name: string;
  status: string;
  cpu: string;
  mem: string;
  type: "pm2" | "screen";
}

interface ServerData {
  id: string;
  name: string;
  ip: string;
  status: "online" | "error";
  cpu: number;
  load: string;
  ram: { used: number; total: number };
  disk: { used: number; total: number; percent: number };
  uptime: string;
  processes: ProcessInfo[];
  error?: string;
}

function ServerCard({ server, index }: { server: ServerData; index: number }) {
  const statusMap: Record<string, "online" | "warning" | "error" | "offline" | "stopped"> = {
    online: "online", stopped: "stopped", errored: "error",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.1 + index * 0.1 }}
      className="glass gradient-border rounded-2xl overflow-hidden hover:bg-bg-surface-hover transition-all duration-300"
    >
      <div className="p-5 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent/20 to-gradient-end/10 flex items-center justify-center">
              <Server size={18} className="text-accent" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-text-primary">{server.name}</h3>
              <span className="text-[10px] text-text-muted font-mono">{server.ip}</span>
            </div>
          </div>
          <StatusDot status={server.status === "online" ? "online" : "error"} label={server.status} />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] text-text-muted uppercase tracking-wider mb-2">
              <Cpu size={10} /> CPU
            </div>
            <ProgressBar value={server.cpu} max={100} size="sm" showLabel={false} label={`CPU ${server.cpu}%`} delay={0.3 + index * 0.1} />
            <span className="text-xs font-mono mt-1 block tabular-nums" style={{ color: colorVar[utilizationColor(server.cpu)] }}>
              {server.cpu}%
            </span>
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-[10px] text-text-muted uppercase tracking-wider mb-2">
              <MemoryStick size={10} /> RAM
            </div>
            <ProgressBar value={server.ram.used} max={server.ram.total} size="sm" showLabel={false} label={`RAM ${server.ram.used}/${server.ram.total}G`} delay={0.35 + index * 0.1} />
            <span className="text-xs text-text-primary font-mono mt-1 block">{server.ram.used}/{server.ram.total}G</span>
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-[10px] text-text-muted uppercase tracking-wider mb-2">
              <HardDrive size={10} /> Disk
            </div>
            <ProgressBar value={server.disk.used} max={server.disk.total} size="sm" showLabel={false} label={`Disk ${server.disk.used}/${server.disk.total}G`} delay={0.4 + index * 0.1} />
            <span className="text-xs text-text-primary font-mono mt-1 block">{server.disk.used}/{server.disk.total}G</span>
          </div>
        </div>
        <div className="flex items-center gap-4 mt-3 text-[10px] text-text-muted">
          <span className="flex items-center gap-1"><Clock size={10} /> {server.uptime}</span>
          <span>Load: {server.load}</span>
        </div>
      </div>

      <div className="p-4 max-h-64 overflow-y-auto">
        <h4 className="text-[10px] font-semibold text-text-muted uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <Activity size={10} /> Processes ({server.processes.length})
        </h4>
        <div className="space-y-0.5">
          {server.processes.map((proc) => (
            <div key={`${proc.name}-${proc.type}`} className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-bg-surface-hover/50 transition-colors">
              <div className="flex items-center gap-2">
                <StatusDot status={statusMap[proc.status] || "offline"} pulse={false} />
                <span className="text-xs text-text-primary font-mono">{proc.name}</span>
                <span className="text-[9px] text-text-muted px-1 py-0.5 rounded bg-bg-elevated">{proc.type}</span>
              </div>
              {proc.type === "pm2" && (
                <div className="flex items-center gap-3 text-[10px] text-text-muted font-mono">
                  <span>{proc.cpu}</span>
                  <span>{proc.mem}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default function ServersTab() {
  const { data: servers, loading, error, refetch } = useFetch<ServerData[]>("/api/servers", 30000);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Servers</h1>
          <p className="text-sm text-text-secondary mt-1">Live infrastructure monitoring</p>
        </div>
        <button
          onClick={refetch}
          className="flex items-center gap-2 px-3 py-1.5 glass rounded-lg text-xs text-text-secondary hover:text-text-primary transition-colors"
        >
          {loading ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
          Refresh
        </button>
      </div>

      {error && (
        <EmptyState
          icon={AlertTriangle}
          title="Couldn’t fetch servers"
          description={error}
          action={
            <button
              type="button"
              onClick={refetch}
              className="px-3 py-1.5 rounded-lg bg-accent/15 border border-accent/30 text-accent text-xs hover:bg-accent/25 transition-colors"
            >
              Retry
            </button>
          }
          size="sm"
        />
      )}

      {loading && !servers ? (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : !servers || servers.length === 0 ? (
        <EmptyState
          icon={Server}
          title="No servers yet"
          description="Connect a server via SSH config to start monitoring CPU, RAM, disk and processes here."
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {servers.map((server, i) => (
            <ServerCard key={server.id} server={server} index={i} />
          ))}
        </div>
      )}
    </motion.div>
  );
}
