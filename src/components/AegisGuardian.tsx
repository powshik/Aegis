import React, { useState } from "react";
import { 
  Users, 
  UserPlus, 
  Activity, 
  Heart, 
  MapPin, 
  Moon, 
  Sparkles, 
  Clock, 
  QrCode,
  CheckCircle,
  Copy,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  X
} from "lucide-react";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  CartesianGrid, 
  XAxis, 
  YAxis, 
  Tooltip 
} from "recharts";

interface AegisGuardianProps {
  currentRecord: any;
  historyRecords: any[];
  onClose?: () => void;
}

export const AegisGuardian: React.FC<AegisGuardianProps> = ({
  currentRecord,
  historyRecords,
  onClose
}) => {
  const [inviteCode, setInviteCode] = useState("AEGIS-842-XDK");
  const [copied, setCopied] = useState(false);
  const [linkingChildName, setLinkingChildName] = useState("");
  const [linkedChildren, setLinkedChildren] = useState([
    {
      uid: "child-1",
      name: "Olivia Thompson (Daughter)",
      age: 12,
      lastActive: "Active 2s ago",
      heartRate: 74,
      spo2: 99,
      steps: 8400,
      riskLevel: "Low" as const,
      healthScore: 94
    },
    {
      uid: "child-2",
      name: "Marcus Thompson (Father)",
      age: 72,
      lastActive: "Active 1m ago",
      heartRate: 82,
      spo2: 96,
      steps: 3400,
      riskLevel: "Moderate" as const,
      healthScore: 78
    }
  ]);
  const [selectedChildUid, setSelectedChildUid] = useState<string>("child-1");

  // Sync selected child data for charts
  const childMockHistory = historyRecords.map((rec, i) => {
    // Generate slightly shifted historical telemetry for the child
    const time = new Date(rec.timestamp);
    return {
      time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      heartRate: selectedChildUid === "child-1" ? Math.max(65, rec.heartRate - 4) : Math.max(72, rec.heartRate + 8),
      spo2: selectedChildUid === "child-1" ? Math.min(100, rec.spo2 + 1) : Math.max(93, rec.spo2 - 1)
    };
  });

  const activeChild = linkedChildren.find(c => c.uid === selectedChildUid) || linkedChildren[0];

  const handleCopy = () => {
    navigator.clipboard.writeText(inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLinkChild = (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkingChildName) return;

    const newChild = {
      uid: `child-${Date.now()}`,
      name: `${linkingChildName} (Linked)`,
      age: 25,
      lastActive: "Just linked",
      heartRate: 72,
      spo2: 98,
      steps: 0,
      riskLevel: "Low" as const,
      healthScore: 92
    };

    setLinkedChildren([...linkedChildren, newChild]);
    setLinkingChildName("");
    setSelectedChildUid(newChild.uid);
  };

  return (
    <div className="space-y-6">
      {/* Overview Header */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight uppercase">Guardian Synchronization Panel</h2>
            <p className="text-[10px] text-slate-400 font-mono">Secure parent/child biometric telemetry syncing</p>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Accounts list & Link Portal */}
        <div className="space-y-6">
          {/* Linked Family Members */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-xs font-bold text-slate-900 tracking-widest uppercase mb-4 font-bold">Linked Accounts</h3>
            
            <div className="space-y-3">
              {linkedChildren.map((child) => (
                <div
                  key={child.uid}
                  onClick={() => setSelectedChildUid(child.uid)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    selectedChildUid === child.uid
                      ? "bg-amber-50 border-amber-300 shadow-sm"
                      : "bg-slate-50 border-slate-100 hover:bg-slate-100"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs font-bold text-slate-900">{child.name}</p>
                      <p className="text-[10px] text-slate-500 font-mono mt-0.5">{child.lastActive}</p>
                    </div>
                    <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${
                      child.riskLevel === "Low" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                    }`}>
                      {child.riskLevel} Risk
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[10px] font-mono">
                    <span className="text-slate-500 flex items-center space-x-1">
                      <Heart className="h-3.5 w-3.5 text-rose-500" />
                      <span className="text-slate-800 font-bold">{child.heartRate} bpm</span>
                    </span>
                    <span className="text-slate-500">Score: <strong className="text-slate-800">{child.healthScore}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Invitation Portal & Code Generator */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
            <div>
              <h3 className="text-xs font-bold text-slate-900 tracking-widest uppercase font-bold">Link New Account</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Invite parent or child devices to pair biometrics</p>
            </div>

            {/* Simulated QR Code */}
            <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-slate-50 border border-slate-100">
              {/* Elegant SVG Mock QR Code */}
              <div className="h-28 w-28 bg-white rounded-xl p-2 flex items-center justify-center shadow-md">
                <svg viewBox="0 0 100 100" className="h-full w-full text-black">
                  <path d="M 0,0 H 30 V 30 H 0 Z M 10,10 H 20 V 20 H 10 Z" fill="currentColor" />
                  <path d="M 70,0 H 100 V 30 H 70 Z M 80,10 H 90 V 20 H 80 Z" fill="currentColor" />
                  <path d="M 0,70 H 30 V 100 H 0 Z M 10,80 H 20 V 90 H 10 Z" fill="currentColor" />
                  <path d="M 40,40 H 60 V 60 H 40 Z" fill="currentColor" />
                  <path d="M 40,0 H 50 V 10 H 40 Z" fill="currentColor" />
                  <path d="M 55,20 H 65 V 30 H 55 Z" fill="currentColor" />
                  <path d="M 0,40 H 10 V 50 H 0 Z" fill="currentColor" />
                  <path d="M 80,45 H 100 V 55 H 80 Z" fill="currentColor" />
                  <path d="M 45,80 H 55 V 100 H 45 Z" fill="currentColor" />
                  <path d="M 75,75 H 90 V 90 H 75 Z" fill="currentColor" />
                </svg>
              </div>
              <span className="text-[9px] font-mono text-slate-400 mt-2.5 uppercase tracking-wider font-bold">Aegis Pair QR Code</span>
            </div>

            {/* Code Field */}
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-100 border border-slate-200">
              <span className="font-mono text-xs text-amber-700 font-bold">{inviteCode}</span>
              <button
                onClick={handleCopy}
                className="text-slate-400 hover:text-slate-800 transition-all cursor-pointer"
                title="Copy Code"
              >
                {copied ? <CheckCircle className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>

            {/* Manual Invite Code Entry */}
            <form onSubmit={handleLinkChild} className="space-y-2">
              <input
                type="text"
                required
                placeholder="Enter relative's name"
                value={linkingChildName}
                onChange={(e) => setLinkingChildName(e.target.value)}
                className="w-full h-9 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white rounded-xl px-3 text-xs text-slate-800 outline-none transition-all font-medium"
              />
              <button
                type="submit"
                className="w-full h-9 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Pair Account Instantly</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Live Child Telemetry Dashboard (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-5">
            {/* Header child metrics summary */}
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-mono text-amber-600 uppercase tracking-widest font-bold">Active Remote Telemetry</span>
                <h3 className="text-sm font-bold text-slate-900 mt-0.5">{activeChild.name}</h3>
              </div>
              <div className="text-right">
                <span className="block text-2xl font-bold text-slate-900">{activeChild.healthScore}/100</span>
                <span className="block text-[8px] font-mono text-slate-400 uppercase tracking-wider">Health Rating</span>
              </div>
            </div>

            {/* Metrics cards row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* HR */}
              <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200">
                <p className="text-[9px] font-mono uppercase tracking-widest text-slate-500 font-bold">Heart Rate</p>
                <div className="flex items-end space-x-1 mt-2">
                  <span className="text-xl font-bold text-slate-900">{activeChild.heartRate}</span>
                  <span className="text-[10px] text-slate-400 font-mono mb-0.5">bpm</span>
                </div>
              </div>

              {/* SpO2 */}
              <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200">
                <p className="text-[9px] font-mono uppercase tracking-widest text-slate-500 font-bold">Oxygen (SpO2)</p>
                <div className="flex items-end space-x-1 mt-2">
                  <span className="text-xl font-bold text-slate-900">{activeChild.spo2}%</span>
                  <span className="text-[10px] text-slate-400 font-mono mb-0.5">SpO2</span>
                </div>
              </div>

              {/* Steps */}
              <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200">
                <p className="text-[9px] font-mono uppercase tracking-widest text-slate-500 font-bold">Daily Steps</p>
                <div className="flex items-end space-x-1 mt-2">
                  <span className="text-xl font-bold text-slate-900">{activeChild.steps}</span>
                  <span className="text-[10px] text-slate-400 font-mono mb-0.5">steps</span>
                </div>
              </div>
            </div>

            {/* Historical chart of the tracked relative */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500 block font-bold">Synchronized Hemodynamic Trend</span>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={childMockHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorChildHR" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.15}/>
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="time" stroke="#94a3b8" fontSize={9} fontClassName="font-mono" />
                    <YAxis stroke="#94a3b8" fontSize={9} fontClassName="font-mono" />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }} labelStyle={{ color: '#64748b', fontSize: '10px', fontWeight: 'bold' }} />
                    <Area type="monotone" dataKey="heartRate" stroke="#f59e0b" name="Heart Rate (bpm)" strokeWidth={2} fillOpacity={1} fill="url(#colorChildHR)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* GPS Map tracking container */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
              <div className="flex items-center space-x-2 text-rose-600 font-bold">
                <MapPin className="h-4 w-4" />
                <span className="text-xs font-semibold">Active Geolocation Map Tracking</span>
              </div>
              
              <div className="h-28 rounded-xl bg-white border border-slate-200 flex flex-col items-center justify-center relative overflow-hidden">
                {/* Visual Grid Lines simulating map vector */}
                <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px]"></div>
                
                {/* Simulating radar circle ping */}
                <div className="relative h-12 w-12 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full bg-amber-500/10 animate-ping"></div>
                  <div className="h-5 w-5 rounded-full bg-amber-500 border border-white shadow flex items-center justify-center">
                    <Activity className="h-2.5 w-2.5 text-white animate-pulse" />
                  </div>
                </div>

                <p className="text-[10px] font-mono text-slate-700 mt-2 z-10 font-medium">
                  {selectedChildUid === "child-1" ? "Stanford Medical Plaza (37.4275° N, 122.1697° W)" : "Pacific Heights Care (37.7915° N, 122.4331° W)"}
                </p>
                <span className="text-[8px] font-mono text-slate-400 uppercase tracking-widest z-10 font-bold">Real-time GPS Tracking via Wearable cellular failover</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
