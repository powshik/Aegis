import React, { useState } from "react";
import { 
  Heart, 
  Activity, 
  Droplet, 
  Thermometer, 
  Wind, 
  Moon, 
  Sparkles, 
  Flame, 
  Footprints, 
  ShieldAlert, 
  BrainCircuit, 
  Clock, 
  CheckCircle,
  HelpCircle,
  ChevronRight,
  TrendingUp,
  RefreshCw
} from "lucide-react";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip 
} from "recharts";
import { HealthRecord, AIPrediction, MedicineReminder } from "../types";
import { ActivityHeatmap } from "./ActivityHeatmap";
import { WeeklyComparison } from "./WeeklyComparison";
import { HealthGoals } from "./HealthGoals";
import { MultiWeekTrend } from "./MultiWeekTrend";

interface AegisDashboardProps {
  currentRecord: HealthRecord;
  historyRecords: HealthRecord[];
  prediction: AIPrediction | null;
  predicting: boolean;
  onTriggerPrediction: () => void;
  medicineReminders: MedicineReminder[];
  onToggleMedicine: (id: string) => void;
  onLogHydration: (amount: number) => void;
}

export const AegisDashboard: React.FC<AegisDashboardProps> = ({
  currentRecord,
  historyRecords,
  prediction,
  predicting,
  onTriggerPrediction,
  medicineReminders,
  onToggleMedicine,
  onLogHydration
}) => {
  const [chartType, setChartType] = useState<"cardio" | "oxygen" | "stress">("cardio");

  // Filter history for charts
  const chartData = historyRecords.slice(-15).map((rec) => {
    const time = new Date(rec.timestamp);
    return {
      time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      heartRate: rec.heartRate,
      systolic: rec.bloodPressureSystolic,
      diastolic: rec.bloodPressureDiastolic,
      spo2: rec.spo2,
      stress: rec.stressLevel,
      temp: rec.bodyTemperature
    };
  });

  // Calculate stats
  const stepsGoal = 10000;
  const stepsPercent = Math.min(100, Math.round((currentRecord.steps / stepsGoal) * 100));

  const hydrationGoal = 2500;
  const hydrationPercent = Math.min(100, Math.round((currentRecord.hydrationMl / hydrationGoal) * 100));

  const sleepGoal = 8;
  const sleepPercent = Math.min(100, Math.round((currentRecord.sleepHours / sleepGoal) * 100));

  return (
    <div className="space-y-6">
      {/* Risk Assessment & AI Prediction Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Health Gauge Meter */}
          <div className="flex items-center space-x-6">
            <div className="relative flex h-28 w-28 items-center justify-center rounded-full bg-slate-50 border-4 border-slate-100 shadow-sm">
              {/* Spinning active ring */}
              <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-rose-500 border-r-blue-500 animate-spin-slow"></div>
              <div className="text-center">
                <span className="block text-3xl font-extrabold tracking-tight text-slate-900 font-sans">
                  {prediction ? prediction.healthScore : "88"}
                </span>
                <span className="block text-[8px] font-mono tracking-widest text-slate-500 uppercase font-bold">
                  HEALTH SCORE
                </span>
              </div>
            </div>

            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-mono font-bold tracking-wider text-blue-600 uppercase">
                  Active AI Prediction System
                </span>
                <Sparkles className="h-3 w-3 text-blue-500 animate-pulse" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight sm:text-2xl mt-1">
                Diagnostic: <span className={prediction?.overallRisk === "High" || prediction?.overallRisk === "Critical" ? "text-rose-600 font-extrabold" : "text-emerald-600"}>{prediction ? prediction.overallRisk : "Low"}</span> Systemic Risk
              </h2>
              <p className="text-xs text-slate-600 mt-1 max-w-lg leading-relaxed font-medium">
                {prediction ? prediction.aiExplanation : "Aegis diagnostics are streaming. Select 'Synthesize AI Insights' below to launch the multi-model Random Forest and XGBoost classifiers."}
              </p>
            </div>
          </div>

          {/* Predict Action */}
          <button
            onClick={onTriggerPrediction}
            disabled={predicting}
            className="flex h-11 items-center justify-center space-x-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-6 text-xs font-bold transition-all shadow-sm cursor-pointer disabled:opacity-50 shrink-0"
          >
            {predicting ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                <span>Processing Classifiers...</span>
              </>
            ) : (
              <>
                <BrainCircuit className="h-4 w-4" />
                <span>Synthesize AI Insights</span>
              </>
            )}
          </button>
        </div>

        {/* Prediction Metrics Timeline Breakdown (Shap) */}
        {prediction && (
          <div className="mt-6 pt-5 border-t border-slate-100 animate-in fade-in slide-in-from-bottom-3 duration-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Model Info */}
              <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200">
                <p className="text-[9px] font-mono uppercase tracking-widest text-slate-500 font-bold">Classifier Pipeline</p>
                <p className="text-sm font-bold text-slate-900 mt-1.5">{prediction.modelUsed}</p>
                <div className="flex justify-between items-center mt-3 text-[10px] font-mono text-slate-500">
                  <span>Confidence</span>
                  <span className="text-emerald-600 font-bold">{prediction.confidenceScore}%</span>
                </div>
              </div>

              {/* Cardiovascular Risk */}
              <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200">
                <p className="text-[9px] font-mono uppercase tracking-widest text-slate-500 font-bold">Cardio / Myocardial Risk</p>
                <div className="flex items-center justify-between mt-1.5">
                  <p className="text-sm font-bold text-slate-900">{prediction.metrics.heartDiseaseRisk}%</p>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${prediction.metrics.heartDiseaseRisk > 40 ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-600"}`}>
                    {prediction.metrics.heartDiseaseRisk > 40 ? "Elevated" : "Optimal"}
                  </span>
                </div>
                {/* Visual score bar */}
                <div className="w-full bg-slate-200 h-1 rounded-full mt-3">
                  <div className="bg-rose-500 h-full rounded-full" style={{ width: `${prediction.metrics.heartDiseaseRisk}%` }}></div>
                </div>
              </div>

              {/* Hydration / Metabolic Risk */}
              <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200">
                <p className="text-[9px] font-mono uppercase tracking-widest text-slate-500 font-bold">Hydration & Dehydration</p>
                <div className="flex items-center justify-between mt-1.5">
                  <p className="text-sm font-bold text-slate-900">{prediction.metrics.dehydrationRisk}%</p>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${prediction.metrics.dehydrationRisk > 50 ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-600"}`}>
                    {prediction.metrics.dehydrationRisk > 50 ? "Dehydrated" : "Hydrated"}
                  </span>
                </div>
                <div className="w-full bg-slate-200 h-1 rounded-full mt-3">
                  <div className="bg-blue-500 h-full rounded-full" style={{ width: `${prediction.metrics.dehydrationRisk}%` }}></div>
                </div>
              </div>

              {/* Sleep Risk */}
              <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200">
                <p className="text-[9px] font-mono uppercase tracking-widest text-slate-500 font-bold">Sleep & Fatigue Index</p>
                <div className="flex items-center justify-between mt-1.5">
                  <p className="text-sm font-bold text-slate-900">{prediction.metrics.fatigueRisk}%</p>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${prediction.metrics.fatigueRisk > 40 ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-600"}`}>
                    {prediction.metrics.fatigueRisk > 40 ? "Fatigued" : "Rested"}
                  </span>
                </div>
                <div className="w-full bg-slate-200 h-1 rounded-full mt-3">
                  <div className="bg-purple-500 h-full rounded-full" style={{ width: `${prediction.metrics.fatigueRisk}%` }}></div>
                </div>
              </div>
            </div>

            {/* Recommendations Bullet list */}
            {prediction.recommendations && prediction.recommendations.length > 0 && (
              <div className="mt-4 rounded-2xl bg-emerald-50 border border-emerald-200 p-4">
                <span className="text-[9px] font-mono uppercase tracking-widest text-emerald-700 font-bold">Actionable Preventive Care Guidelines</span>
                <ul className="mt-2 space-y-2">
                  {prediction.recommendations.map((rec, i) => (
                    <li key={i} className="flex items-start space-x-2 text-xs text-slate-700 font-medium">
                      <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Main Core Biometrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Heart Rate Widget */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500 font-bold">Heart Rate</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
              <Heart className="h-4 w-4 text-rose-500" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-bold text-slate-900">{currentRecord.heartRate}</span>
            <span className="text-xs font-medium text-slate-500 ml-1">bpm</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[10px] font-mono">
            <span className="text-emerald-600 flex items-center space-x-0.5 font-bold">
              <TrendingUp className="h-3 w-3" />
              <span>Normal</span>
            </span>
            <span className="text-slate-400">Resting range: 60-90</span>
          </div>
        </div>

        {/* Blood Pressure Widget */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500 font-bold">Blood Pressure</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Wind className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-bold text-slate-900">
              {currentRecord.bloodPressureSystolic}/{currentRecord.bloodPressureDiastolic}
            </span>
            <span className="text-xs font-medium text-slate-500 ml-1">mmHg</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[10px] font-mono">
            <span className="text-emerald-600 font-bold">Optimal</span>
            <span className="text-slate-400">Normal range: 120/80</span>
          </div>
        </div>

        {/* Oxygen Saturation SpO2 */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500 font-bold">Tissue Oxygen</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <Droplet className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-bold text-slate-900">{currentRecord.spo2}%</span>
            <span className="text-xs font-medium text-slate-500 ml-1">SpO2</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[10px] font-mono">
            <span className={currentRecord.spo2 < 95 ? "text-rose-600 font-bold animate-pulse" : "text-emerald-600 font-bold"}>
              {currentRecord.spo2 < 95 ? "CRITICAL" : "Excellent"}
            </span>
            <span className="text-slate-400">Threshold: 95%</span>
          </div>
        </div>

        {/* Body Temp Widget */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500 font-bold">Body Temperature</span>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <Thermometer className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-bold text-slate-900">{currentRecord.bodyTemperature.toFixed(1)}°C</span>
            <span className="text-xs font-medium text-slate-500 ml-1">Temp</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[10px] font-mono">
            <span className="text-emerald-600 font-bold">Optimal</span>
            <span className="text-slate-400">Normal range: 36.5-37.2</span>
          </div>
        </div>
      </div>

      {/* Visual Analytics & Interactive Graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Real-time Bio-Sensing Charts */}
        <div className="lg:col-span-2 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 tracking-tight uppercase">Continuous Telemetry Streams</h3>
              <p className="text-[10px] text-slate-400 font-mono">Visualizing high-frequency clinical feedback</p>
            </div>

            <div className="flex border border-slate-200 bg-slate-50 rounded-xl p-1 self-start">
              <button
                onClick={() => setChartType("cardio")}
                className={`px-3 py-1 text-[10px] font-mono uppercase rounded-lg transition-all cursor-pointer ${
                  chartType === "cardio" ? "bg-white border border-slate-200 text-slate-900 font-bold shadow-sm" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                Cardio (HR/BP)
              </button>
              <button
                onClick={() => setChartType("oxygen")}
                className={`px-3 py-1 text-[10px] font-mono uppercase rounded-lg transition-all cursor-pointer ${
                  chartType === "oxygen" ? "bg-white border border-slate-200 text-slate-900 font-bold shadow-sm" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                Tissue O2
              </button>
              <button
                onClick={() => setChartType("stress")}
                className={`px-3 py-1 text-[10px] font-mono uppercase rounded-lg transition-all cursor-pointer ${
                  chartType === "stress" ? "bg-white border border-slate-200 text-slate-900 font-bold shadow-sm" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                Stress & Temp
              </button>
            </div>
          </div>

          <div className="h-64 w-full">
            {chartData.length === 0 ? (
              <div className="h-full w-full flex items-center justify-center text-xs text-slate-400 font-mono">
                Streaming biometric feed logs starting...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                {chartType === "cardio" ? (
                  <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorHR" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15}/>
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorBP" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="time" stroke="#94a3b8" fontSize={9} fontClassName="font-mono" />
                    <YAxis stroke="#94a3b8" fontSize={9} fontClassName="font-mono" />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }} labelStyle={{ color: '#64748b', fontSize: '10px', fontWeight: 'bold' }} itemStyle={{ fontSize: '11px', color: '#1e293b' }} />
                    <Area type="monotone" dataKey="heartRate" stroke="#ef4444" name="Heart Rate (bpm)" strokeWidth={2} fillOpacity={1} fill="url(#colorHR)" />
                    <Area type="monotone" dataKey="systolic" stroke="#3b82f6" name="Systolic BP (mmHg)" strokeWidth={2} fillOpacity={1} fill="url(#colorBP)" />
                  </AreaChart>
                ) : chartType === "oxygen" ? (
                  <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="time" stroke="#94a3b8" fontSize={9} fontClassName="font-mono" />
                    <YAxis stroke="#94a3b8" domain={[85, 100]} fontSize={9} fontClassName="font-mono" />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }} labelStyle={{ color: '#64748b', fontSize: '10px', fontWeight: 'bold' }} />
                    <Line type="monotone" dataKey="spo2" stroke="#10b981" name="Oxygen Saturation (% SpO2)" strokeWidth={3} dot={false} />
                  </LineChart>
                ) : (
                  <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorStress" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#a855f7" stopOpacity={0.15}/>
                        <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="time" stroke="#94a3b8" fontSize={9} fontClassName="font-mono" />
                    <YAxis stroke="#94a3b8" fontSize={9} fontClassName="font-mono" />
                    <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)' }} labelStyle={{ color: '#64748b', fontSize: '10px', fontWeight: 'bold' }} />
                    <Area type="monotone" dataKey="stress" stroke="#a855f7" name="Stress Index (%)" strokeWidth={2} fillOpacity={1} fill="url(#colorStress)" />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Goals & Wellness Progress Indicators */}
        <div className="space-y-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 tracking-tight uppercase mb-4 flex items-center justify-between">
              <span>Daily Goals Progress</span>
              <Sparkles className="h-4 w-4 text-amber-500" />
            </h3>

            <div className="space-y-4">
              {/* Steps Progress */}
              <div>
                <div className="flex justify-between items-center text-[10px] font-mono mb-1">
                  <span className="text-slate-500 flex items-center space-x-1 font-bold">
                    <Footprints className="h-3.5 w-3.5 text-amber-500" />
                    <span>Steps Walked</span>
                  </span>
                  <span className="text-slate-800 font-semibold">{currentRecord.steps} / 10k steps</span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200/50">
                  <div className="bg-gradient-to-r from-amber-500 to-orange-500 h-full rounded-full transition-all duration-500" style={{ width: `${stepsPercent}%` }}></div>
                </div>
              </div>

              {/* Hydration Log */}
              <div>
                <div className="flex justify-between items-center text-[10px] font-mono mb-1">
                  <span className="text-slate-500 flex items-center space-x-1 font-bold">
                    <Droplet className="h-3.5 w-3.5 text-sky-400" />
                    <span>Water Intake</span>
                  </span>
                  <span className="text-slate-800 font-semibold">{currentRecord.hydrationMl} / 2500 ml</span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200/50 mb-2">
                  <div className="bg-gradient-to-r from-sky-400 to-blue-500 h-full rounded-full transition-all duration-500" style={{ width: `${hydrationPercent}%` }}></div>
                </div>
                {/* Hydration manual increments */}
                <div className="flex gap-2">
                  <button 
                    onClick={() => onLogHydration(250)}
                    className="flex-1 text-[9px] font-mono py-1 rounded-lg bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold transition-all cursor-pointer"
                  >
                    +250ml Glass
                  </button>
                  <button 
                    onClick={() => onLogHydration(500)}
                    className="flex-1 text-[9px] font-mono py-1 rounded-lg bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold transition-all cursor-pointer"
                  >
                    +500ml Bottle
                  </button>
                </div>
              </div>

              {/* Sleep Index */}
              <div>
                <div className="flex justify-between items-center text-[10px] font-mono mb-1">
                  <span className="text-slate-500 flex items-center space-x-1 font-bold">
                    <Moon className="h-3.5 w-3.5 text-purple-400" />
                    <span>Rest & Sleep</span>
                  </span>
                  <span className="text-slate-800 font-semibold">{currentRecord.sleepHours} hrs slept</span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200/50">
                  <div className="bg-gradient-to-r from-purple-400 to-indigo-500 h-full rounded-full transition-all duration-500" style={{ width: `${sleepPercent}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Active Medicine Reminders */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 tracking-tight uppercase mb-3 flex items-center justify-between">
              <span>Prescription Reminders</span>
              <Clock className="h-4 w-4 text-rose-500" />
            </h3>

            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {medicineReminders.length === 0 ? (
                <p className="text-[10px] font-mono text-slate-400 text-center py-4">No medicines logged.</p>
              ) : (
                medicineReminders.map((reminder) => (
                  <div 
                    key={reminder.id}
                    onClick={() => onToggleMedicine(reminder.id)}
                    className={`flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer ${
                      reminder.isTaken 
                        ? "bg-emerald-50/70 border-emerald-200 opacity-80" 
                        : "bg-slate-50 border-slate-100 hover:bg-slate-100"
                    }`}
                  >
                    <div className="flex items-center space-x-2.5">
                      <div className={`h-2.5 w-2.5 rounded-full ${reminder.isTaken ? "bg-emerald-500" : "bg-rose-500 animate-ping"}`}></div>
                      <div>
                        <p className={`text-xs font-bold ${reminder.isTaken ? "line-through text-slate-400" : "text-slate-800"}`}>
                          {reminder.medicineName}
                        </p>
                        <p className="text-[9px] font-mono text-slate-500 mt-0.5">{reminder.dosage} • {reminder.time}</p>
                      </div>
                    </div>
                    <span className={`text-[9px] font-mono px-2 py-0.5 rounded-md ${reminder.isTaken ? "bg-emerald-100 text-emerald-700 font-bold" : "bg-slate-200 text-slate-600 font-bold"}`}>
                      {reminder.isTaken ? "Taken" : "Mark Taken"}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Daily Biometric Health Targets */}
      <HealthGoals />

      {/* 24/7 Circadian Health Activity Heatmap */}
      <ActivityHeatmap />

      {/* Weekly Comparative Overlay Chart */}
      <WeeklyComparison />

      {/* Multi-Week Trend Analysis for Long-Term Improvements */}
      <MultiWeekTrend />
    </div>
  );
};
