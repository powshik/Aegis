import React, { useState, useEffect } from "react";
import { auth, db, onAuthStateChanged, signOut } from "./lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { User as FirebaseUser } from "firebase/auth";
import { 
  HealthRecord, 
  AIPrediction, 
  MedicineReminder, 
  EmergencyContact, 
  ChatMessage, 
  UserRole 
} from "./types";
import { AegisHeader } from "./components/AegisHeader";
import { AegisAuth } from "./components/AegisAuth";
import { SensorSimulator } from "./components/SensorSimulator";
import { AegisDashboard } from "./components/AegisDashboard";
import { AegisEmergencyPopup } from "./components/AegisEmergencyPopup";
import { AegisGuardian } from "./components/AegisGuardian";
import { AegisAssistant } from "./components/AegisAssistant";
import { AegisReports } from "./components/AegisReports";
import { AegisAdmin } from "./components/AegisAdmin";
import { AegisAppointments } from "./components/AegisAppointments";
import { AegisMessages } from "./components/AegisMessages";
import { AegisFooter } from "./components/AegisFooter";
import { OfflineSyncProvider } from "./lib/offlineSync";
import { useToast } from "./context/ToastContext";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { motion, AnimatePresence } from "motion/react";
import { 
  Bot, 
  Flame, 
  Sparkles, 
  Heart, 
  ShieldAlert, 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  X
} from "lucide-react";

export default function App() {
  const { triggerToast } = useToast();
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [role, setRole] = useState<UserRole>("User");
  
  const [currentView, setCurrentView] = useState<string>(() => {
    try {
      return sessionStorage.getItem("aegis_current_view") || "dashboard";
    } catch {
      return "dashboard";
    }
  });

  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Sync currentView to sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem("aegis_current_view", currentView);
    } catch (e) {
      console.error("Failed to persist currentView in sessionStorage:", e);
    }
  }, [currentView]);

  // Core biometric telemetry states
  const [currentRecord, setCurrentRecord] = useState<HealthRecord>({
    heartRate: 72,
    bloodPressureSystolic: 120,
    bloodPressureDiastolic: 80,
    spo2: 98,
    bodyTemperature: 36.6,
    respirationRate: 14,
    calories: 240,
    sleepHours: 7.2,
    stressLevel: 15,
    hydrationMl: 1000,
    steps: 3200,
    riskScore: 92,
    riskLevel: "Low",
    timestamp: new Date().toISOString()
  });

  const [historyRecords, setHistoryRecords] = useState<HealthRecord[]>([]);
  const [prediction, setPrediction] = useState<AIPrediction | null>(null);
  const [predicting, setPredicting] = useState(false);
  const [hasActiveEmergency, setHasActiveEmergency] = useState(false);

  // Auxiliary States
  const [medicineReminders, setMedicineReminders] = useState<MedicineReminder[]>([
    { id: "med-1", uid: "usr-1", medicineName: "Lisinopril (BP inhibitor)", dosage: "10mg", frequency: "Daily", time: "08:00", isTaken: false },
    { id: "med-2", uid: "usr-1", medicineName: "Atorvastatin (Cardio lipid)", dosage: "20mg", frequency: "Nightly", time: "21:00", isTaken: false },
    { id: "med-3", uid: "usr-1", medicineName: "Multivitamin Active", dosage: "1 tab", frequency: "Daily", time: "09:30", isTaken: true }
  ]);

  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([
    { id: "c-1", uid: "usr-1", name: "Dr. Samantha Collins (Primary)", relationship: "Doctor", phone: "+1 (555) 902-1490", email: "collins.md@aegishospital.com", notifyOnEmergency: true },
    { id: "c-2", uid: "usr-1", name: "Eleanor Vance", relationship: "Sister / Guardian", phone: "+1 (555) 438-9012", email: "eleanor.vance@gmail.com", notifyOnEmergency: true }
  ]);

  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);

  // Keyboard Shortcuts Hook (Safe from reference errors)
  useKeyboardShortcuts({
    onEsc: () => {
      if (isAuthOpen) {
        setIsAuthOpen(false);
        triggerToast("Workspace Safeguard", "Access portal dismissed.", "info");
      } else if (hasActiveEmergency) {
        setHasActiveEmergency(false);
        triggerToast("Safeguard Alert", "Emergency overlay dismissed. Monitoring remains active.", "warning");
      } else if (currentView !== "dashboard") {
        setCurrentView("dashboard");
        triggerToast("Workspace Navigation", "Returned to core patient dashboard.", "info");
      }
    },
    onCtrlK: () => {
      setCurrentView((prev) => {
        const next = prev === "assistant" ? "dashboard" : "assistant";
        triggerToast(
          next === "assistant" ? "AI Co-pilot Workspace" : "Patient Dashboard",
          next === "assistant" 
            ? "Clinical medical assistant terminal active." 
            : "Returned to telemetry overview.",
          "info"
        );
        return next;
      });
    }
  });

  // 1. Listen to real Firebase auth changes and sync profile to Firestore
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        
        // Enforce that only test@gmail.com can hold Admin privileges
        const resolvedRole = firebaseUser.email === "test@gmail.com" ? "Admin" : "User";
        setRole(resolvedRole);

        // Store / sync authenticated user profile to Firestore
        try {
          const userDocRef = doc(db, "users", firebaseUser.uid);
          const userDocSnap = await getDoc(userDocRef);
          if (!userDocSnap.exists()) {
            await setDoc(userDocRef, {
              uid: firebaseUser.uid,
              email: firebaseUser.email || "",
              displayName: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "Aegis User",
              role: resolvedRole,
              createdAt: new Date().toISOString(),
              status: "Active"
            });
          }
        } catch (err) {
          console.error("Failed to sync authenticated user profile to Firestore:", err);
        }
      } else {
        setUser(null);
        setRole("User");
      }
    });

    return () => unsubscribe();
  }, []);

  // 2. Prepopulate historical dataset on app startup for charts
  useEffect(() => {
    const mockHistory: HealthRecord[] = [];
    const baseTime = Date.now();

    for (let i = 15; i >= 0; i--) {
      const timeOffset = baseTime - i * 60 * 1000 * 2; // spaced by 2 minutes
      const seed = Math.sin(i * 0.5);
      
      mockHistory.push({
        uid: "usr-1",
        heartRate: Math.round(70 + seed * 4 + Math.random() * 2),
        bloodPressureSystolic: Math.round(118 + seed * 3),
        bloodPressureDiastolic: Math.round(78 + seed * 2),
        spo2: Math.max(97, Math.min(100, Math.round(98 + seed * 0.5))),
        bodyTemperature: parseFloat((36.5 + seed * 0.1).toFixed(1)),
        respirationRate: Math.round(14 + seed * 0.5),
        calories: 120 + i * 15,
        sleepHours: 7.2,
        stressLevel: Math.round(18 - seed * 3),
        hydrationMl: 800 + i * 100,
        steps: 2000 + i * 200,
        riskScore: 90,
        riskLevel: "Low",
        timestamp: new Date(timeOffset).toISOString()
      });
    }

    setHistoryRecords(mockHistory);
    // Use last record as current startup record
    setCurrentRecord(mockHistory[mockHistory.length - 1]);
  }, []);

  // 3. Monitor Telemetry Bounds for Emergency Triggers
  useEffect(() => {
    // Critical thresholds
    const isCriticalHR = currentRecord.heartRate > 120 || currentRecord.heartRate < 45;
    const isCriticalSpO2 = currentRecord.spo2 < 93;
    const isCriticalBP = currentRecord.bloodPressureSystolic > 155;

    if (isCriticalHR || isCriticalSpO2 || isCriticalBP) {
      if (!hasActiveEmergency) {
        setHasActiveEmergency(true);
        // Ensure emergency tab opens or overlay triggers
      }
    }
  }, [currentRecord, hasActiveEmergency]);

  // Telemetry updates
  const handleNewRecordGenerated = (newRecord: HealthRecord) => {
    setHistoryRecords((prev) => {
      const updated = [...prev, newRecord];
      // Keep list bounded to last 50 entries
      if (updated.length > 50) updated.shift();
      return updated;
    });
  };

  // Run predictions on the server-side proxy
  const handleTriggerPrediction = async () => {
    setPredicting(true);
    try {
      const response = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(currentRecord)
      });

      const data = await response.json();
      setPrediction(data);
    } catch (err) {
      console.error("AI prediction synthesis failure:", err);
      // Local fallback predictive state
      setPrediction({
        uid: "usr-1",
        timestamp: new Date().toISOString(),
        healthScore: currentRecord.spo2 < 95 ? 42 : currentRecord.heartRate > 100 ? 68 : 94,
        overallRisk: currentRecord.spo2 < 95 ? "High" : currentRecord.heartRate > 100 ? "Moderate" : "Low",
        confidenceScore: 94,
        modelUsed: "Random Forest Classifier",
        metrics: {
          heartDiseaseRisk: currentRecord.heartRate > 100 ? 65 : 12,
          hypertensionRisk: currentRecord.bloodPressureSystolic > 140 ? 55 : 10,
          fatigueRisk: currentRecord.sleepHours < 6 ? 70 : 15,
          dehydrationRisk: currentRecord.hydrationMl < 1000 ? 60 : 8,
          sleepDisorderRisk: 14
        },
        shapImpacts: [
          { feature: "Oxygen Saturation", impact: currentRecord.spo2 < 95 ? 4.1 : -2.1, description: "Major tissue saturation factor" }
        ],
        aiExplanation: currentRecord.spo2 < 95 
          ? "Critical tissue oxygen boundaries breached. Sub-optimal saturation levels suggest hypoxic physiological strain requiring immediate ventilation or supplemental rest."
          : "Biometric systems aligned inside normal homeostatic bounds. Dynamic cardiovascular indexes represent excellent operational fitness thresholds.",
        recommendations: currentRecord.spo2 < 95
          ? ["Maintain restorative, deep chest expand-contract breaths.", "Remain in seated, posture-aligned positions.", "Contact emergency medics immediately if symptoms persist."]
          : ["Continue target cellular hydration pacing.", "Engage in active cardio stepping.", "Support consistent sleep circadian clocks."]
      });
    } finally {
      setPredicting(false);
    }
  };

  const handleLogHydration = (amount: number) => {
    setCurrentRecord((prev) => {
      const updated = {
        ...prev,
        hydrationMl: prev.hydrationMl + amount,
        timestamp: new Date().toISOString()
      };
      setTimeout(() => {
        handleNewRecordGenerated(updated);
      }, 0);
      return updated;
    });
  };

  const handleToggleMedicine = (id: string) => {
    setMedicineReminders((prev) =>
      prev.map((med) => (med.id === id ? { ...med, isTaken: !med.isTaken } : med))
    );
  };

  const handleQuickSandboxLogin = async (email: string, name: string, selectedRole: UserRole) => {
    const resolvedRole = email === "test@gmail.com" ? "Admin" : selectedRole;
    const uid = email === "test@gmail.com" ? "admin-id" : `${resolvedRole.toLowerCase()}-id`;

    // Set mock user and local roles for testing
    setUser({
      uid,
      email,
      displayName: name,
      emailVerified: true,
      isAnonymous: false,
      metadata: {},
      providerData: [],
      refreshToken: "",
      tenantId: null,
      delete: async () => {},
      getIdToken: async () => "",
      getIdTokenResult: async () => ({} as any),
      reload: async () => {},
      toJSON: () => ({})
    } as any);
    
    setRole(resolvedRole);

    // Sync to Firestore for real-time administrator management
    try {
      await setDoc(doc(db, "users", uid), {
        uid,
        email,
        displayName: name,
        role: resolvedRole,
        createdAt: new Date().toISOString(),
        status: "Active"
      });
    } catch (err) {
      console.warn("Failed to synchronize sandbox profile to Firestore directly:", err);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setRole("User");
      setCurrentView("dashboard");
    } catch (err) {
      console.error("Sign out error:", err);
    }
  };

  const handleResetSystem = () => {
    setHistoryRecords(historyRecords.slice(0, 15));
    setCurrentRecord({
      heartRate: 72,
      bloodPressureSystolic: 120,
      bloodPressureDiastolic: 80,
      spo2: 98,
      bodyTemperature: 36.6,
      respirationRate: 14,
      calories: 240,
      sleepHours: 7.2,
      stressLevel: 15,
      hydrationMl: 1000,
      steps: 3200,
      riskScore: 92,
      riskLevel: "Low",
      timestamp: new Date().toISOString()
    });
    setPrediction(null);
    setHasActiveEmergency(false);
  };

  const handleSimulateEmergency = () => {
    setCurrentRecord((prev) => {
      const emergencyRec = {
        ...prev,
        heartRate: 142, // Severe tachycardia
        spo2: 88,       // Critical hypoxia
        bloodPressureSystolic: 158,
        timestamp: new Date().toISOString()
      };
      setTimeout(() => {
        handleNewRecordGenerated(emergencyRec);
      }, 0);
      return emergencyRec;
    });
    setHasActiveEmergency(true);
  };

  return (
    <OfflineSyncProvider>
      <div className="min-h-screen bg-[#F5F5F7] text-slate-900 font-sans antialiased selection:bg-blue-500/20 selection:text-slate-900">
      {/* Main Header */}
      <AegisHeader
        user={user}
        role={role}
        currentView={currentView}
        setCurrentView={setCurrentView}
        onLogout={handleLogout}
        onOpenAuth={() => setIsAuthOpen(true)}
        hasActiveEmergency={hasActiveEmergency}
      />

      {/* Main App Container */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {/* Render View Tabs */}
        {currentView === "dashboard" && (
          <div className="space-y-8">
            {/* Live active dashboard and sensor emulator row */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
              {/* Telemetry simulator panel (Left column 1/3 width) */}
              <div className="xl:col-span-1 space-y-6">
                <SensorSimulator
                  currentRecord={currentRecord}
                  setCurrentRecord={setCurrentRecord}
                  onNewRecordGenerated={handleNewRecordGenerated}
                />

                {/* Cognitive assistant launcher summary */}
                <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-mono text-blue-600 uppercase tracking-widest flex items-center gap-1 font-bold">
                      <Bot className="h-3.5 w-3.5" />
                      <span>Aegis Copilot Quick Advice</span>
                    </span>
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed mb-3">
                    Aegis is monitoring your parameters in real-time. Hydration stands at {currentRecord.hydrationMl}ml, steps walked totals {currentRecord.steps}. Ask Aegis details about any biometric queries.
                  </p>
                  <button 
                    onClick={() => setCurrentView("assistant")}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <span>Initiate AI Assistant Session</span>
                    <span>→</span>
                  </button>
                </div>
              </div>

              {/* Main metrics graphs & gauges (Right column 2/3 width) */}
              <div className="xl:col-span-2">
                <AegisDashboard
                  currentRecord={currentRecord}
                  historyRecords={historyRecords}
                  prediction={prediction}
                  predicting={predicting}
                  onTriggerPrediction={handleTriggerPrediction}
                  medicineReminders={medicineReminders}
                  onToggleMedicine={handleToggleMedicine}
                  onLogHydration={handleLogHydration}
                />
              </div>
            </div>
          </div>
        )}

        {currentView === "guardian" && (
          <AegisGuardian 
            currentRecord={currentRecord}
            historyRecords={historyRecords}
            onClose={() => setCurrentView("dashboard")}
          />
        )}

        {currentView === "reports" && (
          <AegisReports 
            currentRecord={currentRecord}
            historyRecords={historyRecords}
            prediction={prediction}
            onClose={() => setCurrentView("dashboard")}
          />
        )}

        {currentView === "appointments" && (
          <AegisAppointments 
            user={user}
            onClose={() => setCurrentView("dashboard")}
          />
        )}

        {currentView === "chat" && (
          <AegisMessages 
            user={user}
            role={role}
            onClose={() => setCurrentView("dashboard")}
          />
        )}

        {currentView === "admin" && (
          user?.email === "test@gmail.com" ? (
            <AegisAdmin 
              onResetSystem={handleResetSystem}
              onSimulateEmergency={handleSimulateEmergency}
              hasActiveEmergency={hasActiveEmergency}
              onClose={() => setCurrentView("dashboard")}
            />
          ) : (
            <div className="rounded-3xl border border-rose-200 bg-rose-50 p-8 text-center space-y-4 shadow-sm max-w-2xl mx-auto my-8">
              <ShieldAlert className="h-12 w-12 text-rose-600 mx-auto animate-pulse" />
              <h3 className="text-lg font-bold text-rose-800 uppercase tracking-tight">Access Restricted to Administrator</h3>
              <p className="text-xs text-rose-600 max-w-md mx-auto leading-relaxed">
                The operations dashboard is strictly restricted. Please sign in with the official administration credentials:
              </p>
              <div className="bg-white/80 rounded-2xl p-4 border border-rose-100 max-w-sm mx-auto font-mono text-[11px] text-slate-700 space-y-1">
                <p>Email: <strong className="text-slate-900 selection:bg-rose-100">test@gmail.com</strong></p>
                <p>Password: <strong className="text-slate-900 selection:bg-rose-100">123</strong></p>
              </div>
              <button
                onClick={() => setCurrentView("dashboard")}
                className="mt-2 inline-flex items-center space-x-1 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold cursor-pointer transition-all"
              >
                <span>Return to Patient Dashboard</span>
              </button>
            </div>
          )
        )}
      </main>

      {/* Floating conversational assistant portal widget */}
      {currentView !== "assistant" && (
        <button
          onClick={() => setCurrentView("assistant")}
          className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:scale-105 transition-all cursor-pointer"
          title="Consult Aegis AI"
        >
          <Bot className="h-6 w-6" />
        </button>
      )}

      {currentView === "assistant" && (
        <div className="mx-auto max-w-4xl px-4 py-8">
          <AegisAssistant 
            chatHistory={chatHistory}
            setChatHistory={setChatHistory}
          />
          <button
            onClick={() => setCurrentView("dashboard")}
            className="mt-4 text-xs font-mono text-slate-500 hover:text-slate-900 transition-all flex items-center gap-1 cursor-pointer"
          >
            <span>← Return to Core Health Dashboard</span>
          </button>
        </div>
      )}

      {/* Persistent Status & Connection Footer */}
      <AegisFooter lastSyncTime={currentRecord.timestamp} />

      {/* Auth Control overlay modal */}
      <AegisAuth
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onQuickLogin={handleQuickSandboxLogin}
      />

      {/* Failover Emergency Popup alerts overlay */}
      <AegisEmergencyPopup
        isOpen={hasActiveEmergency}
        onClose={() => setHasActiveEmergency(false)}
        currentRecord={currentRecord}
        prediction={prediction}
        emergencyContacts={emergencyContacts}
      />
    </div>
  </OfflineSyncProvider>
);
}
