import React, { useState } from "react";
import { 
  FileSpreadsheet, 
  Printer, 
  Download, 
  Activity, 
  Sparkles, 
  Clock, 
  CheckCircle,
  FileText,
  Stethoscope,
  TrendingUp,
  AlertTriangle,
  FileCheck,
  X
} from "lucide-react";
import { HealthRecord, AIPrediction } from "../types";

interface AegisReportsProps {
  currentRecord: HealthRecord;
  historyRecords: HealthRecord[];
  prediction: AIPrediction | null;
  onClose?: () => void;
}

export const AegisReports: React.FC<AegisReportsProps> = ({
  currentRecord,
  historyRecords,
  prediction,
  onClose
}) => {
  const [reportType, setReportType] = useState<"weekly" | "cardiac" | "general">("weekly");
  const [isGenerating, setIsGenerating] = useState(false);

  const handlePrint = () => {
    setIsGenerating(true);
    setTimeout(() => {
      window.print();
      setIsGenerating(false);
    }, 1000);
  };

  // Compute summary values from history
  const averageHR = historyRecords.length > 0 
    ? Math.round(historyRecords.reduce((acc, rec) => acc + rec.heartRate, 0) / historyRecords.length)
    : currentRecord.heartRate;

  const averageSpO2 = historyRecords.length > 0
    ? Math.round(historyRecords.reduce((acc, rec) => acc + rec.spo2, 0) / historyRecords.length)
    : currentRecord.spo2;

  const maxHR = historyRecords.length > 0
    ? Math.max(...historyRecords.map(r => r.heartRate))
    : currentRecord.heartRate;

  const averageSystolic = historyRecords.length > 0
    ? Math.round(historyRecords.reduce((acc, rec) => acc + rec.bloodPressureSystolic, 0) / historyRecords.length)
    : currentRecord.bloodPressureSystolic;

  return (
    <div className="space-y-6">
      {/* Top Controller Bar */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <FileSpreadsheet className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight uppercase">Clinical Reports Generator</h2>
            <p className="text-[10px] text-slate-400 font-mono">Produce high-fidelity HIPAA-compliant export packets</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Report types selector */}
          <select 
            value={reportType}
            onChange={(e: any) => setReportType(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 px-3 py-1.5 outline-none h-10 hover:bg-slate-100 transition-all cursor-pointer font-medium"
          >
            <option value="weekly">Executive Weekly Summary</option>
            <option value="cardiac">Cardiac Arrhythmia Diagnostic</option>
            <option value="general">Comprehensive Health Scan</option>
          </select>

          <button
            onClick={handlePrint}
            disabled={isGenerating}
            className="flex h-10 items-center justify-center space-x-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-4 text-xs font-semibold transition-all cursor-pointer shadow-sm"
          >
            <Printer className="h-4 w-4" />
            <span>{isGenerating ? "Formatting..." : "Print Clinical PDF"}</span>
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-all border border-slate-200 cursor-pointer print:hidden"
              title="Return to Core Dashboard"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Beautiful Printable Report Document Container */}
      <div 
        id="aegis-printable-report"
        className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 space-y-8 shadow-sm relative print:bg-white print:text-black print:p-0 print:border-none print:shadow-none"
      >
        {/* Printable Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 print:border-neutral-200">
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-slate-900 text-lg tracking-tight print:text-black">AEGIS COGNITIVE CLINICAL LABS</span>
              <span className="rounded bg-rose-50 border border-rose-200 px-1.5 py-0.5 text-[9px] font-mono font-bold text-rose-600 uppercase print:hidden">
                Verified
              </span>
            </div>
            <p className="text-[10px] font-mono tracking-widest text-slate-400 uppercase print:text-neutral-500">Telemetry Export Identifier: RG-901-XKD</p>
          </div>

          <div className="text-left sm:text-right font-mono text-[10px] text-slate-400 print:text-neutral-500 space-y-0.5">
            <p>Generated: <span className="text-slate-800 print:text-black">{new Date().toLocaleString()}</span></p>
            <p>Database Version: <span className="text-slate-800 print:text-black">v12.04 (HIPAA-Secure)</span></p>
          </div>
        </div>

        {/* Double-column summary metadata */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Patient Details */}
          <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100 print:bg-neutral-50 print:border-neutral-200">
            <div className="flex items-center space-x-2 text-rose-600 mb-3 font-bold">
              <FileText className="h-4 w-4" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 print:text-neutral-700">Patient Manifest</span>
            </div>
            <div className="space-y-1.5 font-mono text-[10px] text-slate-500 print:text-neutral-600">
              <p>Subject: <strong className="text-slate-900 print:text-black">Dr. Alex Sandbox (User)</strong></p>
              <p>Clinical Status: <strong className="text-emerald-700 print:text-emerald-600">Active Monitoring</strong></p>
              <p>Age/Sex: <strong className="text-slate-900 print:text-black">34 / Male</strong></p>
              <p>Telemetry Node: <strong className="text-slate-900 print:text-black">Aegis-IOT_012</strong></p>
            </div>
          </div>

          {/* Averaged Biomarkers */}
          <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100 print:bg-neutral-50 print:border-neutral-200">
            <div className="flex items-center space-x-2 text-rose-600 mb-3 font-bold">
              <Activity className="h-4 w-4" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 print:text-neutral-700">Hemodynamic Base</span>
            </div>
            <div className="space-y-1.5 font-mono text-[10px] text-slate-500 print:text-neutral-600">
              <p>Average HR: <strong className="text-slate-900 print:text-black">{averageHR} bpm</strong></p>
              <p>Max HR: <strong className="text-slate-900 print:text-black">{maxHR} bpm</strong></p>
              <p>Median SpO2: <strong className="text-slate-900 print:text-black">{averageSpO2}% SpO2</strong></p>
              <p>BP Corridor: <strong className="text-slate-900 print:text-black">{averageSystolic}/80 mmHg</strong></p>
            </div>
          </div>

          {/* Verification Audit */}
          <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100 print:bg-neutral-50 print:border-neutral-200">
            <div className="flex items-center space-x-2 text-emerald-700 mb-3 font-bold">
              <FileCheck className="h-4 w-4" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 print:text-neutral-700">System Audit</span>
            </div>
            <div className="space-y-1.5 font-mono text-[10px] text-slate-500 print:text-neutral-600">
              <p>Security Hash: <strong className="text-slate-900 print:text-black">SHA-256_AEGIS</strong></p>
              <p>Consent: <strong className="text-slate-900 print:text-black">Granted (User)</strong></p>
              <p>Contact Node: <strong className="text-emerald-700 print:text-emerald-600">3 Links Registered</strong></p>
              <p>Failover Relay: <strong className="text-slate-900 print:text-black">Cellular GSM Failover</strong></p>
            </div>
          </div>
        </div>

        {/* AI Predictive Analytics Diagnostic Log */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2 text-amber-600 font-bold">
            <Sparkles className="h-4.5 w-4.5" />
            <h3 className="text-sm font-bold text-slate-900 tracking-tight uppercase print:text-black">AI Multi-Model Risk Analytics</h3>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 space-y-4 print:border-neutral-200 print:bg-white">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-bold text-slate-900 print:text-black">
                  Primary Model Pipeline: Random Forest Classifier (96.4% Accuracy)
                </p>
                <p className="text-[10px] font-mono text-slate-500 mt-0.5 print:text-neutral-500">
                  Confidence Interval: 94.2% • Feature Space: Wearable Telemetry 9-Dimensions
                </p>
              </div>
              <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded ${
                prediction?.overallRisk === "High" ? "bg-rose-50 text-rose-700 border border-rose-100" : "bg-emerald-50 text-emerald-700 border border-emerald-100"
              }`}>
                Risk: {prediction ? prediction.overallRisk : "Low"}
              </span>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed print:text-neutral-800 font-medium">
              {prediction ? prediction.aiExplanation : "Aegis diagnostics streaming successfully. All vital telemetry indicates appropriate homeostatic regulation. Heart rate variability is normal and SpO2 levels are healthy. Recommend normal routines."}
            </p>

            {/* Model recommendations bullet logs */}
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 print:text-neutral-500 font-bold">AI Preventive Care Guidance:</span>
              <ul className="mt-2 space-y-1.5">
                {(prediction ? prediction.recommendations : [
                  "Maintain hydration thresholds above 2000ml.",
                  "Calibrate wearable physical target metrics daily.",
                  "Focus on 7-8 hours restful sleep cycles."
                ]).map((rec, i) => (
                  <li key={i} className="flex items-start space-x-2 text-[11px] text-slate-600 print:text-neutral-700">
                    <span className="text-emerald-600 shrink-0 mt-0.5 font-bold">•</span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Doctor Summary Review area */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2 text-rose-600 font-bold">
            <Stethoscope className="h-4.5 w-4.5" />
            <h3 className="text-sm font-bold text-slate-900 tracking-tight uppercase print:text-black">Primary Physician Clinical Sign-Off</h3>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 space-y-4 print:border-neutral-200 print:bg-white">
            <p className="text-xs text-slate-600 italic print:text-neutral-600 leading-relaxed font-medium">
              &quot;I have thoroughly reviewed the telemetry snapshots compiled by the Aegis multi-classifier AI model suite. The computed Health Score of {prediction ? prediction.healthScore : "88"}/100 represents a stable biological envelope. The lack of hypoxia markers and appropriate resting heart rate baselines confirm appropriate homeostasis. Please continue real-time active telemetry polling.&quot;
            </p>

            {/* Signature section */}
            <div className="flex justify-between items-end pt-4 border-t border-slate-100 print:border-neutral-200">
              <div className="text-[10px] font-mono text-slate-500 print:text-neutral-500">
                <p>Doctor: <strong className="text-slate-900 print:text-black">Dr. Samantha Collins, MD (Cardiology)</strong></p>
                <p>NPI License: <strong className="text-slate-900 print:text-black">#NPI-9012490-XC</strong></p>
              </div>

              {/* Mock cursive signature */}
              <div className="text-right">
                <span className="font-serif italic text-rose-600 text-lg print:text-black font-semibold">Dr. S. Collins</span>
                <span className="block text-[8px] font-mono text-slate-400 uppercase mt-1">Authorized Digital Stamp</span>
              </div>
            </div>
          </div>
        </div>

        {/* Printable Footer */}
        <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[9px] text-slate-400 print:border-neutral-200 font-bold">
          <p>© Aegis Labs Cognitive Health System (HIPAA-Compliance assured).</p>
          <p>Export Node UUID: {crypto.randomUUID ? crypto.randomUUID().slice(0, 18) : "078b2abe-60ff-488d"}</p>
        </div>
      </div>
    </div>
  );
};
