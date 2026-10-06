import React, { useState } from "react";
import {
  Cloud,
  Server,
  RefreshCw,
  Play,
  ExternalLink,
  Activity,
  CheckCircle2,
  Terminal,
} from "lucide-react";

interface CloudPanelProps {
  onTriggerDeploy: () => void;
  onOpenTerminalWithCommand: (cmd: string) => void;
}

export const CloudPanel: React.FC<CloudPanelProps> = ({
  onTriggerDeploy,
  onOpenTerminalWithCommand,
}) => {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const services = [
    { name: "blockhost-api", type: "PaaS Web Service", status: "Running", uptime: "99.98%", region: "us-east" },
    { name: "blockhost-db", type: "Managed Postgres", status: "Healthy", uptime: "100%", region: "us-east" },
    { name: "tiaga-agent-worker", type: "Background Worker", status: "Idle", uptime: "99.9%", region: "us-east" },
  ];

  const vpsList = [
    { hostname: "vps-starter-01", ip: "194.163.140.22", plan: "Starter (4 vCPU, 8GB)", status: "Active" },
    { hostname: "vps-scale-prod", ip: "194.163.140.89", plan: "Scale (16 vCPU, 60GB)", status: "Active" },
  ];

  return (
    <div className="h-full flex flex-col bg-zinc-950 text-zinc-300 select-none overflow-y-auto">
      {/* Cloud Header */}
      <div className="px-3 py-2.5 border-b border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Cloud size={15} className="text-blue-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-200">
            Blockhost Cloud
          </span>
        </div>
        <button
          onClick={() => {
            setIsRefreshing(true);
            setTimeout(() => setIsRefreshing(false), 600);
          }}
          className={`p-1 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded ${
            isRefreshing ? "animate-spin" : ""
          }`}
          title="Refresh Cloud Status"
        >
          <RefreshCw size={13} />
        </button>
      </div>

      {/* Account Info */}
      <div className="p-3 bg-zinc-900/60 border-b border-zinc-800/80 m-2 rounded-xl">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[11px] text-zinc-400">Account:</span>
          <span className="text-xs font-mono font-semibold text-white">Seemsyt</span>
        </div>
        <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-2">
          <span>Cluster Status:</span>
          <span className="flex items-center gap-1 text-emerald-400 text-[10px]">
            <CheckCircle2 size={11} />
            <span>All systems operational</span>
          </span>
        </div>
        <button
          onClick={onTriggerDeploy}
          className="w-full flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-medium py-1.5 rounded-lg text-xs transition-colors shadow-md"
        >
          <Play size={12} fill="currentColor" />
          <span>Deploy Workspace (`bh deploy`)</span>
        </button>
      </div>

      {/* Active PaaS Services */}
      <div className="px-3 py-2">
        <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
          PaaS Services
        </span>
        <div className="mt-2 space-y-1.5">
          {services.map((svc) => (
            <div
              key={svc.name}
              className="p-2 rounded-lg bg-zinc-900/40 border border-zinc-800/80 hover:border-zinc-700 transition-colors"
            >
              <div className="flex items-center justify-between text-xs font-mono font-semibold text-zinc-200">
                <span>{svc.name}</span>
                <span className="text-[10px] text-emerald-400 font-sans px-1.5 py-0.2 rounded bg-emerald-950/40 border border-emerald-800/40">
                  {svc.status}
                </span>
              </div>
              <div className="flex items-center justify-between text-[10px] text-zinc-500 mt-1 font-mono">
                <span>{svc.type}</span>
                <span>{svc.uptime}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Connected VPS Fleet */}
      <div className="px-3 py-2 border-t border-zinc-800/80">
        <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
          VPS Fleet (Reseller Control)
        </span>
        <div className="mt-2 space-y-1.5">
          {vpsList.map((vps) => (
            <div
              key={vps.hostname}
              className="p-2 rounded-lg bg-zinc-900/40 border border-zinc-800/80 hover:border-zinc-700 transition-colors"
            >
              <div className="flex items-center justify-between text-xs font-mono text-zinc-200">
                <span className="font-semibold">{vps.hostname}</span>
                <span className="text-[10px] text-blue-400">{vps.ip}</span>
              </div>
              <div className="flex items-center justify-between text-[10px] text-zinc-500 mt-1">
                <span>{vps.plan}</span>
                <button
                  onClick={() => onOpenTerminalWithCommand(`ssh root@${vps.ip}`)}
                  className="text-[10px] text-zinc-400 hover:text-white flex items-center gap-1 bg-zinc-800 px-1.5 py-0.5 rounded"
                >
                  <Terminal size={10} />
                  <span>SSH</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
