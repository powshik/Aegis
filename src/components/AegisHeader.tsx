import React from "react";
import { 
  HeartHandshake, 
  User, 
  LogOut, 
  Activity, 
  ShieldAlert, 
  Sparkles,
  Users,
  FileSpreadsheet,
  Settings,
  Calendar,
  MessageSquare,
  Wifi,
  WifiOff
} from "lucide-react";
import { User as FirebaseUser } from "firebase/auth";
import { UserRole } from "../types";
import { useOfflineSync } from "../lib/offlineSync";

interface AegisHeaderProps {
  user: FirebaseUser | null;
  role: UserRole;
  currentView: string;
  setCurrentView: (view: string) => void;
  onLogout: () => void;
  onOpenAuth: () => void;
  hasActiveEmergency: boolean;
}

export const AegisHeader: React.FC<AegisHeaderProps> = ({
  user,
  role,
  currentView,
  setCurrentView,
  onLogout,
  onOpenAuth,
  hasActiveEmergency
}) => {
  const { isOnline, queue, syncQueueNow } = useOfflineSync();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Brand Logo */}
        <div 
          onClick={() => setCurrentView("dashboard")}
          className="flex cursor-pointer items-center space-x-2.5"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 shadow-sm shadow-blue-500/10">
            <HeartHandshake className="h-5.5 w-5.5 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="font-sans font-semibold tracking-tight text-slate-900 text-lg">AEGIS</span>
              <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-mono font-bold text-blue-600 border border-blue-200">
                PRO
              </span>
            </div>
            <p className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">Health Guard AI</p>
          </div>
        </div>

        {/* Desktop View Navigation */}
        <nav className="hidden md:flex items-center space-x-1 border border-slate-200 bg-slate-100 rounded-full p-1">
          <button
            onClick={() => setCurrentView("dashboard")}
            className={`flex items-center space-x-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              currentView === "dashboard"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-950 hover:bg-white/50"
            }`}
          >
            <Activity className="h-3.5 w-3.5" />
            <span>Dashboard</span>
          </button>
          
          <button
            onClick={() => setCurrentView("guardian")}
            className={`flex items-center space-x-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              currentView === "guardian"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-950 hover:bg-white/50"
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>Guardian Monitor</span>
          </button>

          <button
            onClick={() => setCurrentView("reports")}
            className={`flex items-center space-x-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              currentView === "reports"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-950 hover:bg-white/50"
            }`}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Health Reports</span>
          </button>

          <button
            onClick={() => setCurrentView("appointments")}
            className={`flex items-center space-x-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              currentView === "appointments"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-950 hover:bg-white/50"
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>Appointments</span>
          </button>

          <button
            onClick={() => setCurrentView("chat")}
            className={`flex items-center space-x-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              currentView === "chat"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-955 hover:bg-white/50"
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Secure Chat</span>
          </button>

          {user?.email === "test@gmail.com" && (
            <button
              onClick={() => setCurrentView("admin")}
              className={`flex items-center space-x-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                currentView === "admin"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-950 hover:bg-white/50"
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
              <span>Admin Control</span>
            </button>
          )}
        </nav>

        {/* Right Status & Actions */}
        <div className="flex items-center space-x-3">
          {/* Connection State Indicator */}
          <button
            onClick={queue.length > 0 ? () => { syncQueueNow(); } : undefined}
            disabled={isOnline && queue.length === 0}
            className={`flex items-center space-x-2 rounded-full px-3 py-1 border transition-all ${
              isOnline 
                ? "bg-emerald-50/50 border-emerald-200/60 text-emerald-700" 
                : "bg-amber-50/50 border-amber-200/60 text-amber-700 hover:bg-amber-100/50 cursor-pointer shadow-sm animate-pulse"
            }`}
            title={!isOnline ? "You are offline. Click to manually synchronize updates if connection is restored." : "Cloud database is connected and fully operational."}
          >
            <span className="relative flex h-2 w-2">
              <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${
                isOnline ? "animate-ping bg-emerald-400" : "animate-pulse bg-amber-400"
              }`}></span>
              <span className={`relative inline-flex h-2 w-2 rounded-full ${
                isOnline ? "bg-emerald-500" : "bg-amber-500"
              }`}></span>
            </span>
            <span className="text-[10px] font-mono font-bold tracking-wider uppercase flex items-center gap-1">
              {isOnline ? (
                <>
                  <Wifi className="h-3 w-3" />
                  <span className="hidden sm:inline">Online</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3 w-3" />
                  <span>
                    Offline {queue.length > 0 ? `(${queue.length})` : ""}
                  </span>
                </>
              )}
            </span>
          </button>

          {/* Emergency Glow */}
          {hasActiveEmergency && (
            <div className="flex items-center space-x-2 rounded-full bg-rose-50 px-3 py-1 border border-rose-200 animate-pulse">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-600"></span>
              </span>
              <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-rose-600">
                EMERGENCY
              </span>
            </div>
          )}

          {/* User Section */}
          {user ? (
            <div className="flex items-center space-x-3">
              <div className="hidden sm:flex flex-col text-right">
                <span className="text-xs font-semibold text-slate-800">{user.displayName || user.email}</span>
                <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest">
                  {role}
                </span>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 border border-slate-200 text-slate-700 shadow-inner">
                {user.photoURL ? (
                  <img 
                    src={user.photoURL} 
                    alt={user.displayName || "User"} 
                    className="h-full w-full rounded-xl object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <User className="h-4.5 w-4.5" />
                )}
              </div>
              <button
                onClick={onLogout}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-600 border border-slate-200 transition-all text-slate-500 cursor-pointer"
                title="Log Out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center space-x-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 h-9 text-xs font-semibold text-white shadow-sm transition-all cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Connect Cloud</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile View Sub-Navigation */}
      <div className="md:hidden flex items-center justify-around border-t border-slate-200 bg-white/95 px-2 py-2">
        <button
          onClick={() => setCurrentView("dashboard")}
          className={`flex flex-col items-center space-y-1 py-1 px-3 rounded-lg text-[10px] font-semibold transition-all ${
            currentView === "dashboard" ? "text-blue-600 bg-blue-50" : "text-slate-500 hover:text-slate-900"
          }`}
        >
          <Activity className="h-4 w-4" />
          <span>Dashboard</span>
        </button>
        <button
          onClick={() => setCurrentView("guardian")}
          className={`flex flex-col items-center space-y-1 py-1 px-3 rounded-lg text-[10px] font-semibold transition-all ${
            currentView === "guardian" ? "text-blue-600 bg-blue-50" : "text-slate-500 hover:text-slate-900"
          }`}
        >
          <Users className="h-4 w-4" />
          <span>Guardian</span>
        </button>
        <button
          onClick={() => setCurrentView("reports")}
          className={`flex flex-col items-center space-y-1 py-1 px-3 rounded-lg text-[10px] font-semibold transition-all ${
            currentView === "reports" ? "text-blue-600 bg-blue-50" : "text-slate-500 hover:text-slate-900"
          }`}
        >
          <FileSpreadsheet className="h-4 w-4" />
          <span>Reports</span>
        </button>
        <button
          onClick={() => setCurrentView("appointments")}
          className={`flex flex-col items-center space-y-1 py-1 px-3 rounded-lg text-[10px] font-semibold transition-all ${
            currentView === "appointments" ? "text-blue-600 bg-blue-50" : "text-slate-500 hover:text-slate-900"
          }`}
        >
          <Calendar className="h-4 w-4" />
          <span>Appointments</span>
        </button>
        <button
          onClick={() => setCurrentView("chat")}
          className={`flex flex-col items-center space-y-1 py-1 px-3 rounded-lg text-[10px] font-semibold transition-all ${
            currentView === "chat" ? "text-blue-600 bg-blue-50" : "text-slate-500 hover:text-slate-900"
          }`}
        >
          <MessageSquare className="h-4 w-4" />
          <span>Secure Chat</span>
        </button>
        {user?.email === "test@gmail.com" && (
          <button
            onClick={() => setCurrentView("admin")}
            className={`flex flex-col items-center space-y-1 py-1 px-3 rounded-lg text-[10px] font-semibold transition-all ${
              currentView === "admin" ? "text-blue-600 bg-blue-50" : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <Settings className="h-4 w-4" />
            <span>Admin</span>
          </button>
        )}
      </div>
    </header>
  );
};
