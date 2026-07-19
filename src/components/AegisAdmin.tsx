import React, { useState } from "react";
import { 
  Settings, 
  Users, 
  Cpu, 
  Server, 
  Database, 
  ShieldCheck, 
  ToggleLeft, 
  ToggleRight, 
  CheckCircle, 
  Terminal,
  Activity,
  AlertOctagon,
  RefreshCw,
  X
} from "lucide-react";

interface AegisAdminProps {
  onResetSystem: () => void;
  onSimulateEmergency: () => void;
  hasActiveEmergency: boolean;
  onClose?: () => void;
}

export const AegisAdmin: React.FC<AegisAdminProps> = ({
  onResetSystem,
  onSimulateEmergency,
  hasActiveEmergency,
  onClose
}) => {
  const [pipelineState, setPipelineState] = useState(true);
  const [cloudSyncState, setCloudSyncState] = useState(true);
  const [voiceAlertsState, setVoiceAlertsState] = useState(true);
  const [adminNotification, setAdminNotification] = useState<string | null>(null);

  const [systemUsers, setSystemUsers] = useState([
    { uid: "usr-1", name: "Dr. Alex (User)", role: "User", email: "user@aegisguard.io", status: "Active" },
    { uid: "usr-2", name: "Marcus Thompson", role: "Guardian", email: "guardian@aegisguard.io", status: "Active" },
    { uid: "usr-3", name: "Administrator Suite", role: "Admin", email: "admin@aegisguard.io", status: "Active" }
  ]);

  const showNotification = (msg: string) => {
    setAdminNotification(msg);
    setTimeout(() => setAdminNotification(null), 3000);
  };

  const handleTogglePipeline = () => {
    setPipelineState(!pipelineState);
    showNotification(`Telemetry classifier pipeline ${!pipelineState ? "ENABLED" : "SUSPENDED"}.`);
  };

  const handleToggleCloudSync = () => {
    setCloudSyncState(!cloudSyncState);
    showNotification(`Firestore multi-region synchronization ${!cloudSyncState ? "ONLINE" : "OFFLINE"}.`);
  };

  const handleToggleUserStatus = (uid: string) => {
    setSystemUsers(prev => prev.map(user => {
      if (user.uid === uid) {
        const newStatus = user.status === "Active" ? "Suspended" : "Active";
        showNotification(`User ${user.name} status updated to ${newStatus}.`);
        return { ...user, status: newStatus };
      }
      return user;
    }));
  };

  return (
    <div className="space-y-6">
      {/* Admin Panel Header */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
            <Settings className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight uppercase">Aegis Operations & System Control</h2>
            <p className="text-[10px] text-slate-400 font-mono">Configure machine learning pipelines & high-availability servers</p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-all border border-slate-200 cursor-pointer"
            title="Return to Core Dashboard"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {adminNotification && (
        <div className="rounded-2xl bg-purple-50 border border-purple-200 px-4 py-2.5 text-center text-xs font-mono font-medium text-purple-700 animate-fade-in flex items-center justify-center space-x-2">
          <CheckCircle className="h-4 w-4" />
          <span>{adminNotification}</span>
        </div>
      )}

      {/* Main Admin Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: System controls & metrics */}
        <div className="space-y-6">
          {/* Real-time System Metrics */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-900 tracking-widest uppercase font-bold">High Availability Core Stats</h3>

            <div className="space-y-3 font-mono text-[10px] text-slate-500">
              {/* Active Listeners */}
              <div className="flex justify-between items-center p-2 rounded-xl bg-slate-50 border border-slate-100">
                <span className="flex items-center gap-1.5">
                  <Database className="h-3.5 w-3.5 text-sky-600" />
                  <span>Firestore Listeners</span>
                </span>
                <span className="text-slate-900 font-bold">14 Active sockets</span>
              </div>

              {/* Uptime */}
              <div className="flex justify-between items-center p-2 rounded-xl bg-slate-50 border border-slate-100">
                <span className="flex items-center gap-1.5">
                  <Server className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Cloud Run Uptime</span>
                </span>
                <span className="text-emerald-700 font-bold">99.98% (Normal)</span>
              </div>

              {/* API response */}
              <div className="flex justify-between items-center p-2 rounded-xl bg-slate-50 border border-slate-100">
                <span className="flex items-center gap-1.5">
                  <Cpu className="h-3.5 w-3.5 text-amber-600" />
                  <span>Gemini Roundtrip API</span>
                </span>
                <span className="text-slate-900 font-bold">420ms</span>
              </div>

              {/* Host region */}
              <div className="flex justify-between items-center p-2 rounded-xl bg-slate-50 border border-slate-100">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-rose-600" />
                  <span>Failover Strategy</span>
                </span>
                <span className="text-rose-700 font-bold">Dual-Region Active</span>
              </div>
            </div>
          </div>

          {/* Quick System Actions */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-900 tracking-widest uppercase font-bold">Operations Override</h3>

            <div className="space-y-2">
              <button
                onClick={onSimulateEmergency}
                disabled={hasActiveEmergency}
                className="w-full h-10 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all cursor-pointer disabled:opacity-50"
              >
                <AlertOctagon className="h-4 w-4 animate-pulse" />
                <span>Trigger Manual Test Emergency</span>
              </button>

              <button
                onClick={onResetSystem}
                className="w-full h-10 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Purge Biometrics & Reset Logs</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column (2/3 width) - Pipeline Controls & User Registry */}
        <div className="lg:col-span-2 space-y-6">
          {/* Core Pipeline Controls */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-900 tracking-widest uppercase font-bold">Machine Learning Telemetry Pipelines</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Telemetry pipeline toggle */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex justify-between items-center">
                <div>
                  <p className="text-xs font-bold text-slate-900">Continuous Classifier Stream</p>
                  <p className="text-[9px] font-mono text-slate-500 mt-0.5">Runs Random Forest predictions</p>
                </div>
                <button 
                  onClick={handleTogglePipeline}
                  className="text-slate-400 hover:text-slate-800 transition-all cursor-pointer"
                >
                  {pipelineState ? <ToggleRight className="h-8 w-8 text-emerald-600" /> : <ToggleLeft className="h-8 w-8 text-slate-400" />}
                </button>
              </div>

              {/* Firestore database sync toggle */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex justify-between items-center">
                <div>
                  <p className="text-xs font-bold text-slate-900">Multi-Region Firestore Sync</p>
                  <p className="text-[9px] font-mono text-slate-500 mt-0.5">Assures cross-device redundancy</p>
                </div>
                <button 
                  onClick={handleToggleCloudSync}
                  className="text-slate-400 hover:text-slate-800 transition-all cursor-pointer"
                >
                  {cloudSyncState ? <ToggleRight className="h-8 w-8 text-emerald-600" /> : <ToggleLeft className="h-8 w-8 text-slate-400" />}
                </button>
              </div>
            </div>
          </div>

          {/* User Directory Management */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-900 tracking-widest uppercase font-bold">Aegis Platform Directory Registry</h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 text-[10px] font-bold">
                    <th className="pb-2.5 font-normal uppercase tracking-wider font-bold">Clinical Subject</th>
                    <th className="pb-2.5 font-normal uppercase tracking-wider font-bold">Access Scope</th>
                    <th className="pb-2.5 font-normal uppercase tracking-wider font-bold font-bold">Verification</th>
                    <th className="pb-2.5 font-normal uppercase tracking-wider text-right font-bold">Operations</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {systemUsers.map((user) => (
                    <tr key={user.uid} className="text-slate-700">
                      <td className="py-3">
                        <span className="block font-semibold text-slate-900">{user.name}</span>
                        <span className="block text-[9px] text-slate-400">{user.email}</span>
                      </td>
                      <td className="py-3 uppercase text-[9px] font-bold text-amber-600">{user.role}</td>
                      <td className="py-3">
                        <span className={`inline-flex px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          user.status === "Active" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-rose-50 text-rose-700 border border-rose-100"
                        }`}>
                          {user.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => handleToggleUserStatus(user.uid)}
                          className={`text-[9px] uppercase px-2.5 py-1 rounded-lg border font-bold transition-all cursor-pointer ${
                            user.status === "Active" 
                              ? "border-rose-200 text-rose-700 bg-rose-50 hover:bg-rose-100" 
                              : "border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
                          }`}
                        >
                          {user.status === "Active" ? "Suspend" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
