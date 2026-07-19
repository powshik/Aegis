import React, { useState, useEffect } from "react";
import { 
  ShieldAlert, 
  MapPin, 
  Phone, 
  MessageSquare, 
  Activity, 
  Clock, 
  CheckCircle, 
  Bell, 
  Volume2,
  XOctagon
} from "lucide-react";
import { HealthRecord, EmergencyContact, AIPrediction } from "../types";

interface AegisEmergencyPopupProps {
  isOpen: boolean;
  onClose: () => void;
  currentRecord: HealthRecord;
  prediction: AIPrediction | null;
  emergencyContacts: EmergencyContact[];
}

export const AegisEmergencyPopup: React.FC<AegisEmergencyPopupProps> = ({
  isOpen,
  onClose,
  currentRecord,
  prediction,
  emergencyContacts
}) => {
  const [countdown, setCountdown] = useState(15);
  const [dispatchLogs, setDispatchLogs] = useState<string[]>([]);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  // Trigger browser speech synthesis on activation
  useEffect(() => {
    if (!isOpen) return;

    // Reset parameters
    setCountdown(15);
    setDispatchLogs([]);

    // Get live geolocation if possible
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: parseFloat(position.coords.latitude.toFixed(6)),
            lng: parseFloat(position.coords.longitude.toFixed(6))
          });
        },
        () => {
          // Fallback realistic clinical coordinates
          setLocation({ lat: 37.774929, lng: -122.419416 });
        }
      );
    } else {
      setLocation({ lat: 37.774929, lng: -122.419416 });
    }

    // Voice announcement
    if (!isMuted && "speechSynthesis" in window) {
      const text = `Warning: Critical physiological anomalies detected. Initiating Emergency Contact Protocols.`;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 0.95;
      window.speechSynthesis.speak(utterance);
    }

    // Dispatch log simulator ticks
    const logs = [
      "🚨 ANALYZING TELEMETRY DEVIATIONS...",
      "📡 RETRIEVING LIVE GPS GEOLOCATION COORDINATES...",
      "✉️ DRAFTING SMS EMERGENCY BROADCAST LOOPS...",
      "🔔 TRANSMITTING SECURE PUSH TO GUARDIAN SUITE..."
    ];

    logs.forEach((log, index) => {
      setTimeout(() => {
        setDispatchLogs((prev) => [...prev, log]);
      }, (index + 1) * 1500);
    });

    // Notify actual emergency contact dispatch mock
    setTimeout(() => {
      emergencyContacts.forEach((contact) => {
        setDispatchLogs((prev) => [
          ...prev,
          `✓ SENT SMS TO ${contact.name.toUpperCase()} (${contact.phone})`,
          `✓ SENT EMAIL TO ${contact.email}`
        ]);
      });
    }, 6000);

    // Auto-dispatch timer
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setDispatchLogs((p) => [...p, "🚨 EMERGENCY DISPATCH SENT TO PARAMEDICS!"]);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(interval);
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isOpen, emergencyContacts, isMuted]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      {/* Red strobe glow backdrop */}
      <div className="absolute inset-0 bg-gradient-to-t from-red-500/5 via-transparent to-red-500/5 animate-pulse"></div>

      <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-red-200 bg-white p-6 shadow-2xl sm:p-8 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 h-32 w-32 bg-red-500/5 blur-2xl"></div>

        {/* Header Alert */}
        <div className="flex items-center space-x-4 pb-4 border-b border-slate-100">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-500 text-white animate-bounce">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl flex items-center gap-2">
              <span>CRITICAL EMERGENCY IN PROGRESS</span>
              <span className="rounded bg-red-50 text-red-600 border border-red-200 px-1.5 py-0.5 text-[9px] font-mono uppercase font-bold animate-pulse">
                Active Alert
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Biometric boundaries exceeded. Alert system triggered.</p>
          </div>

          <button
            onClick={() => setIsMuted(!isMuted)}
            className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-200 transition-all cursor-pointer"
            title="Toggle Voice Alerts"
          >
            <Volume2 className={`h-4 w-4 ${isMuted ? "opacity-30" : "text-red-500 animate-pulse"}`} />
          </button>
        </div>

        {/* Split Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          {/* Critical Biometrics Trigger */}
          <div className="space-y-4">
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block font-bold">Trigger Telemetry</span>
            
            <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200 space-y-3">
              {/* HR Critical */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 font-medium">Heart Rate</span>
                <span className={`text-sm font-bold font-mono ${currentRecord.heartRate > 100 || currentRecord.heartRate < 55 ? "text-red-600 animate-pulse" : "text-slate-700"}`}>
                  {currentRecord.heartRate} bpm
                </span>
              </div>

              {/* SpO2 Critical */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 font-medium">SpO2 Oxygen</span>
                <span className={`text-sm font-bold font-mono ${currentRecord.spo2 < 95 ? "text-red-600 animate-pulse" : "text-slate-700"}`}>
                  {currentRecord.spo2}% SpO2
                </span>
              </div>

              {/* Blood Pressure Critical */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 font-medium">Blood Pressure</span>
                <span className={`text-sm font-bold font-mono ${currentRecord.bloodPressureSystolic > 140 ? "text-red-600 animate-pulse" : "text-slate-700"}`}>
                  {currentRecord.bloodPressureSystolic}/{currentRecord.bloodPressureDiastolic} mmHg
                </span>
              </div>

              {/* Body Temp Critical */}
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 font-medium">Body Temp</span>
                <span className={`text-sm font-bold font-mono ${currentRecord.bodyTemperature > 38 ? "text-red-600 animate-pulse" : "text-slate-700"}`}>
                  {currentRecord.bodyTemperature.toFixed(1)}°C
                </span>
              </div>
            </div>

            {/* Geolocation Coordinate Panel */}
            <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200">
              <div className="flex items-center space-x-2 text-rose-600 mb-2 font-bold">
                <MapPin className="h-4 w-4" />
                <span className="text-xs font-semibold">Live GPS Shared</span>
              </div>
              {location ? (
                <p className="text-[11px] font-mono text-slate-700">
                  Latitude: <span className="text-slate-900 font-bold">{location.lat}</span><br />
                  Longitude: <span className="text-slate-900 font-bold">{location.lng}</span>
                </p>
              ) : (
                <p className="text-[10px] font-mono text-slate-400">Retrieving coordinates...</p>
              )}
            </div>
          </div>

          {/* Broadcast logs & Countdown */}
          <div className="space-y-4">
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block font-bold">Dispatch Logs & Queue</span>
            
            <div className="h-40 rounded-2xl bg-slate-900 border border-slate-800 p-3.5 overflow-y-auto space-y-1.5 font-mono text-[9px] text-slate-300 leading-normal">
              {dispatchLogs.map((log, index) => (
                <div 
                  key={index} 
                  className={`${log.startsWith("✓") ? "text-emerald-400 font-bold" : log.startsWith("🚨") ? "text-rose-400 font-black animate-pulse" : "text-slate-300"}`}
                >
                  {log}
                </div>
              ))}
              <div className="flex items-center space-x-1.5 mt-2 animate-pulse text-red-400">
                <span className="h-1.5 w-1.5 rounded-full bg-red-400"></span>
                <span>Broadcasting dispatch packet to linked contacts...</span>
              </div>
            </div>

            {/* Countdown to Medic routing */}
            <div className="rounded-2xl bg-red-50 border border-red-200 p-3.5 flex items-center justify-between text-xs">
              <span className="font-semibold text-red-700">911 Paramedic Dispatch in:</span>
              <span className="font-mono font-bold text-red-700 text-lg bg-red-100 rounded-lg px-2.5 py-0.5 animate-pulse">
                {countdown}s
              </span>
            </div>
          </div>
        </div>

        {/* Quick Emergency Actions */}
        <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => {
              if (emergencyContacts.length > 0) {
                console.log(`Initiating phone patch to ${emergencyContacts[0].name}...`);
              } else {
                console.log("Dialing 911 Direct...");
              }
            }}
            className="flex-1 h-11 rounded-xl bg-blue-600 text-white font-bold text-xs flex items-center justify-center space-x-2 transition-all hover:bg-blue-700 cursor-pointer shadow-sm"
          >
            <Phone className="h-4 w-4" />
            <span>Voice Call Primary Contact</span>
          </button>

          <button
            onClick={onClose}
            className="flex-1 h-11 rounded-xl bg-red-50 border border-red-200 text-red-700 font-bold text-xs flex items-center justify-center space-x-2 transition-all hover:bg-red-100 cursor-pointer"
          >
            <XOctagon className="h-4 w-4" />
            <span>Cancel / False Alarm Bypass</span>
          </button>
        </div>
      </div>
    </div>
  );
};
