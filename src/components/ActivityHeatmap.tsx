import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Activity, 
  Clock, 
  Heart, 
  BrainCircuit, 
  Droplet, 
  Thermometer, 
  ShieldAlert, 
  Sparkles, 
  Info,
  Flame,
  Moon
} from "lucide-react";

interface CellData {
  day: string;
  dayIdx: number;
  hour: number;
  hourLabel: string;
  heartRate: number;
  stress: number;
  spo2: number;
  bodyTemp: number;
  riskScore: number; // 0-100
  riskLevel: "Low" | "Moderate" | "High" | "Critical";
  activityType: "Resting" | "Active Cardio" | "Working" | "Deep Sleep" | "Light Exercise";
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const ActivityHeatmap: React.FC = () => {
  const [selectedMetric, setSelectedMetric] = useState<"risk" | "heartRate" | "stress" | "spo2">("risk");
  const [selectedCell, setSelectedCell] = useState<CellData | null>(null);
  const [hoveredCell, setHoveredCell] = useState<CellData | null>(null);

  // Generate deterministic 24/7 health activity data
  const heatmapData = useMemo(() => {
    const data: CellData[] = [];
    
    DAYS.forEach((day, dayIdx) => {
      for (let hour = 0; hour < 24; hour++) {
        const hourLabel = hour === 0 ? "12 AM" : hour === 12 ? "12 PM" : hour > 12 ? `${hour - 12} PM` : `${hour} AM`;
        
        // Build simulated biometric base parameters based on day and hour patterns
        // Sleep hours (12 AM to 6 AM)
        const isSleep = hour >= 23 || hour <= 6;
        // Business hours/Work stress hours (9 AM to 5 PM)
        const isWork = hour >= 9 && hour <= 17 && dayIdx !== 0 && dayIdx !== 6;
        // Evening workout/Active cardio hours (6 PM to 8 PM)
        const isActive = (hour === 18 || hour === 19) && (dayIdx === 1 || dayIdx === 3 || dayIdx === 5);

        let heartRate = 70;
        let stress = 25;
        let spo2 = 98;
        let bodyTemp = 36.6;
        let activityType: CellData["activityType"] = "Resting";

        if (isSleep) {
          heartRate = Math.round(58 + (dayIdx % 3) + Math.sin(hour) * 3);
          stress = Math.round(10 + Math.cos(hour) * 5);
          spo2 = Math.round(96 + Math.sin(dayIdx + hour) * 1.5);
          bodyTemp = 36.3;
          activityType = "Deep Sleep";
        } else if (isActive) {
          heartRate = Math.round(135 + (dayIdx * 4) + Math.cos(hour) * 8);
          stress = Math.round(35 + Math.sin(hour) * 15);
          spo2 = Math.round(97 + Math.sin(hour) * 1);
          bodyTemp = 37.1;
          activityType = "Active Cardio";
        } else if (isWork) {
          heartRate = Math.round(78 + (dayIdx * 2) + Math.sin(hour) * 5);
          stress = Math.round(62 + (dayIdx % 2 * 10) + Math.cos(hour) * 12);
          spo2 = 98;
          bodyTemp = 36.7;
          activityType = "Working";
        } else {
          // General active/light movement
          heartRate = Math.round(72 + Math.sin(hour) * 6);
          stress = Math.round(28 + Math.cos(dayIdx) * 8);
          spo2 = Math.round(98 + (dayIdx % 2 ? 0.5 : -0.5));
          bodyTemp = 36.6;
          activityType = "Light Exercise";
        }

        // Periodic anomaly seed to visualize some high risk blocks
        // e.g. Tuesday at 2 PM (work stress spike) and Thursday at 10 PM (fatigue)
        if (dayIdx === 2 && hour === 14) {
          heartRate = 112;
          stress = 88;
          spo2 = 95;
          bodyTemp = 36.9;
          activityType = "Working";
        } else if (dayIdx === 4 && hour === 22) {
          heartRate = 95;
          stress = 78;
          spo2 = 94;
          bodyTemp = 36.4;
          activityType = "Resting";
        }

        // Calculate Overall Risk Score
        const hrRisk = heartRate > 120 ? 40 : heartRate > 90 ? 20 : heartRate < 55 ? 15 : 0;
        const stressRisk = stress > 75 ? 35 : stress > 50 ? 15 : 0;
        const spo2Risk = spo2 < 95 ? 45 : spo2 < 97 ? 20 : 0;
        const riskScore = Math.min(100, hrRisk + stressRisk + spo2Risk + (dayIdx % 2 * 5));
        
        let riskLevel: CellData["riskLevel"] = "Low";
        if (riskScore > 75) riskLevel = "Critical";
        else if (riskScore > 50) riskLevel = "High";
        else if (riskScore > 25) riskLevel = "Moderate";

        data.push({
          day,
          dayIdx,
          hour,
          hourLabel,
          heartRate,
          stress,
          spo2,
          bodyTemp,
          riskScore,
          riskLevel,
          activityType
        });
      }
    });

    return data;
  }, []);

  // Filter color logic for heatmap grids based on metric
  const getCellColor = (cell: CellData) => {
    if (selectedMetric === "risk") {
      const score = cell.riskScore;
      if (score <= 15) return "bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border-emerald-200/40";
      if (score <= 35) return "bg-emerald-200 hover:bg-emerald-300 text-emerald-900 border-emerald-300/40";
      if (score <= 55) return "bg-amber-100 hover:bg-amber-200 text-amber-800 border-amber-200/40";
      if (score <= 75) return "bg-orange-200 hover:bg-orange-300 text-orange-900 border-orange-400/40";
      return "bg-rose-400 hover:bg-rose-500 text-white border-rose-500/40 animate-pulse";
    }

    if (selectedMetric === "heartRate") {
      const hr = cell.heartRate;
      if (hr < 60) return "bg-blue-100/80 hover:bg-blue-200/80 text-blue-800 border-blue-200/40";
      if (hr <= 85) return "bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border-emerald-200/40";
      if (hr <= 110) return "bg-amber-100 hover:bg-amber-200 text-amber-800 border-amber-200/40";
      return "bg-rose-400 hover:bg-rose-500 text-white border-rose-500/40";
    }

    if (selectedMetric === "stress") {
      const str = cell.stress;
      if (str <= 20) return "bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border-emerald-200/40";
      if (str <= 45) return "bg-emerald-200/80 hover:bg-emerald-300/80 text-emerald-900 border-emerald-300/40";
      if (str <= 70) return "bg-amber-100 hover:bg-amber-200 text-amber-800 border-amber-200/40";
      return "bg-purple-300 hover:bg-purple-400 text-purple-900 border-purple-400/40";
    }

    if (selectedMetric === "spo2") {
      const o2 = cell.spo2;
      if (o2 >= 98) return "bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border-emerald-200/40";
      if (o2 >= 96) return "bg-amber-100 hover:bg-amber-200 text-amber-800 border-amber-200/40";
      return "bg-rose-400 hover:bg-rose-500 text-white border-rose-500/40";
    }

    return "bg-slate-100 text-slate-800 border-slate-200";
  };

  // Quick helper to fetch cells of a specific day
  const getCellsForDay = (dayIdx: number) => {
    return heatmapData.filter((c) => c.dayIdx === dayIdx);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-6"
    >
      {/* Header and Filter Selector */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono font-bold tracking-wider text-blue-600 uppercase">
              Chronobiology Monitor
            </span>
            <Sparkles className="h-3 w-3 text-blue-500 animate-pulse" />
          </div>
          <h3 className="text-base font-bold text-slate-900 tracking-tight uppercase mt-0.5">
            24/7 Clinical Activity Heatmap
          </h3>
          <p className="text-[11px] text-slate-500 leading-relaxed max-w-xl">
            Displays biometric risk fluctuations mapped across the circadian week. Click on any cell to inspect detailed hour-by-hour vital reports.
          </p>
        </div>

        {/* Dynamic Metric Filter Selector */}
        <div className="flex flex-wrap border border-slate-200 bg-slate-50 rounded-2xl p-1 shrink-0 self-start">
          <button
            onClick={() => {
              setSelectedMetric("risk");
              setSelectedCell(null);
            }}
            className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
              selectedMetric === "risk" 
                ? "bg-white text-slate-900 shadow-sm border border-slate-200/50" 
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            System Risk
          </button>
          <button
            onClick={() => {
              setSelectedMetric("heartRate");
              setSelectedCell(null);
            }}
            className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
              selectedMetric === "heartRate" 
                ? "bg-white text-slate-900 shadow-sm border border-slate-200/50" 
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            Heart Rate
          </button>
          <button
            onClick={() => {
              setSelectedMetric("stress");
              setSelectedCell(null);
            }}
            className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
              selectedMetric === "stress" 
                ? "bg-white text-slate-900 shadow-sm border border-slate-200/50" 
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            Stress Level
          </button>
          <button
            onClick={() => {
              setSelectedMetric("spo2");
              setSelectedCell(null);
            }}
            className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
              selectedMetric === "spo2" 
                ? "bg-white text-slate-900 shadow-sm border border-slate-200/50" 
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            Oxygen SpO2
          </button>
        </div>
      </div>

      {/* Grid Container with responsive Horizontal Scroll wrapper */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50/20 p-4 scrollbar-thin">
        <div className="min-w-[760px] space-y-2">
          {/* Hour labels (X axis header) */}
          <div className="grid text-center items-center" style={{ gridTemplateColumns: "repeat(25, minmax(0, 1fr))" }}>
            {/* Empty corner cell */}
            <div className="col-span-1 text-[9px] font-mono font-bold text-slate-400 text-left uppercase">
              Day
            </div>
            {Array.from({ length: 24 }).map((_, hourIdx) => {
              const label = hourIdx === 0 ? "12a" : hourIdx === 12 ? "12p" : hourIdx > 12 ? `${hourIdx - 12}p` : `${hourIdx}a`;
              return (
                <div key={hourIdx} className="text-[9px] font-mono font-bold text-slate-400">
                  {label}
                </div>
              );
            })}
          </div>

          {/* Day grids (Y axis items) */}
          <div className="space-y-1.5">
            {DAYS.map((day, dayIdx) => {
              const dayCells = getCellsForDay(dayIdx);
              return (
                <div key={day} className="grid items-center" style={{ gridTemplateColumns: "repeat(25, minmax(0, 1fr))" }}>
                  {/* Left row header (Day Name) */}
                  <div className="col-span-1 text-[10px] font-bold text-slate-600 uppercase tracking-wider text-left font-mono">
                    {SHORT_DAYS[dayIdx]}
                  </div>

                  {/* 24 Hour blocks */}
                  {dayCells.map((cell) => {
                    const isSelected = selectedCell?.dayIdx === cell.dayIdx && selectedCell?.hour === cell.hour;
                    const isHovered = hoveredCell?.dayIdx === cell.dayIdx && hoveredCell?.hour === cell.hour;
                    
                    return (
                      <div
                        key={cell.hour}
                        onClick={() => setSelectedCell(cell)}
                        onMouseEnter={() => setHoveredCell(cell)}
                        onMouseLeave={() => setHoveredCell(null)}
                        className={`h-7 mx-0.5 rounded-md border cursor-pointer transition-all duration-150 relative flex items-center justify-center ${getCellColor(cell)} ${
                          isSelected ? "ring-2 ring-blue-600 scale-105 z-10 shadow-md border-blue-600" : ""
                        } ${isHovered ? "scale-105 shadow-sm" : ""}`}
                      >
                        {/* Micro visual flags for specific events or triggers */}
                        {cell.riskLevel === "Critical" && (
                          <span className="absolute h-1.5 w-1.5 bg-rose-600 rounded-full top-0.5 right-0.5 animate-ping"></span>
                        )}

                        {/* Interactive Tooltip shown above cells when hovered */}
                        {isHovered && (
                          <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-slate-900 text-white p-3 rounded-xl shadow-lg z-50 pointer-events-none min-w-[180px] space-y-1.5 text-left border border-slate-800">
                            <div className="flex justify-between items-center pb-1 border-b border-slate-800">
                              <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400 font-bold">{cell.day.slice(0,3)} • {cell.hourLabel}</span>
                              <span className={`text-[8px] px-1.5 py-0.5 rounded font-mono font-extrabold uppercase ${
                                cell.riskLevel === "Critical" ? "bg-rose-500/20 text-rose-400" :
                                cell.riskLevel === "High" ? "bg-orange-500/20 text-orange-400" :
                                cell.riskLevel === "Moderate" ? "bg-amber-500/20 text-amber-400" : "bg-emerald-500/20 text-emerald-400"
                              }`}>
                                {cell.riskLevel}
                              </span>
                            </div>
                            <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] font-mono">
                              <span className="text-slate-400">Heart Rate:</span>
                              <span className="text-white font-bold">{cell.heartRate} bpm</span>
                              <span className="text-slate-400">Stress:</span>
                              <span className="text-white font-bold">{cell.stress}%</span>
                              <span className="text-slate-400">Tissue O2:</span>
                              <span className="text-white font-bold">{cell.spo2}%</span>
                              <span className="text-slate-400">Activity:</span>
                              <span className="text-white font-bold truncate">{cell.activityType}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Legend & Calibration Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-[10px] font-mono pt-2 border-t border-slate-100">
        <div className="flex items-center space-x-1">
          <Info className="h-3 w-3 text-slate-400" />
          <span className="text-slate-400">Color spectrum indicates calibration intensity:</span>
        </div>

        {/* Legend color chips */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1.5">
            <div className="h-3 w-3 rounded bg-emerald-100 border border-emerald-200"></div>
            <span className="text-slate-500 font-bold">Optimal / Low</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <div className="h-3 w-3 rounded bg-emerald-200 border border-emerald-300"></div>
            <span className="text-slate-500 font-bold">Moderate</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <div className="h-3 w-3 rounded bg-amber-100 border border-amber-200"></div>
            <span className="text-slate-500 font-bold">Elevated</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <div className="h-3 w-3 rounded bg-orange-200 border border-orange-300"></div>
            <span className="text-slate-500 font-bold">High</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <div className="h-3 w-3 rounded bg-rose-400 border border-rose-500"></div>
            <span className="text-slate-500 font-bold">Severe Risk</span>
          </div>
        </div>
      </div>

      {/* Expanded Diagnostics & Insights Block (Revealed on click) */}
      <AnimatePresence mode="wait">
        {selectedCell ? (
          <motion.div
            key="diagnostics-panel"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 overflow-hidden"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              {/* Left Column: Diagnostics summary */}
              <div className="space-y-3 flex-1">
                <div className="flex items-center space-x-2.5">
                  <div className={`p-2 rounded-xl text-white ${
                    selectedCell.riskLevel === "Critical" ? "bg-rose-500" :
                    selectedCell.riskLevel === "High" ? "bg-orange-500" :
                    selectedCell.riskLevel === "Moderate" ? "bg-amber-500" : "bg-emerald-500"
                  }`}>
                    <Activity className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-[9px] font-mono uppercase tracking-widest text-slate-500 font-bold">
                      Circadian Audit Snapshot
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 uppercase">
                      {selectedCell.day}, {selectedCell.hourLabel} • Vital Metrics Analysis
                    </h4>
                  </div>
                </div>

                {/* Simulated biometrics detailed chips */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <div className="flex justify-between items-center">
                      <span className="text-[8px] font-mono text-slate-400 uppercase font-bold">Heart Rate</span>
                      <Heart className="h-3.5 w-3.5 text-rose-500" />
                    </div>
                    <p className="text-lg font-bold text-slate-900 mt-1">{selectedCell.heartRate} <span className="text-[10px] text-slate-500 font-medium">bpm</span></p>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <div className="flex justify-between items-center">
                      <span className="text-[8px] font-mono text-slate-400 uppercase font-bold">Stress Index</span>
                      <BrainCircuit className="h-3.5 w-3.5 text-purple-500" />
                    </div>
                    <p className="text-lg font-bold text-slate-900 mt-1">{selectedCell.stress}%</p>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <div className="flex justify-between items-center">
                      <span className="text-[8px] font-mono text-slate-400 uppercase font-bold">Oxygen SpO2</span>
                      <Droplet className="h-3.5 w-3.5 text-blue-500" />
                    </div>
                    <p className="text-lg font-bold text-slate-900 mt-1">{selectedCell.spo2}%</p>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <div className="flex justify-between items-center">
                      <span className="text-[8px] font-mono text-slate-400 uppercase font-bold">Body Temp</span>
                      <Thermometer className="h-3.5 w-3.5 text-amber-500" />
                    </div>
                    <p className="text-lg font-bold text-slate-900 mt-1">{selectedCell.bodyTemp.toFixed(1)} °C</p>
                  </div>
                </div>
              </div>

              {/* Right Column: Preventive Guidance / Health Recommendation based on Risk Level */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 lg:w-96 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-[9px] font-mono uppercase tracking-widest text-slate-400 font-extrabold">Physician Recommendation</span>
                    <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded-md ${
                      selectedCell.riskLevel === "Critical" ? "bg-rose-100 text-rose-700" :
                      selectedCell.riskLevel === "High" ? "bg-orange-100 text-orange-700" :
                      selectedCell.riskLevel === "Moderate" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
                    }`}>
                      {selectedCell.riskLevel} Risk State
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-700 leading-relaxed font-medium">
                    {selectedCell.riskLevel === "Critical" && (
                      "Vitals show heavy cardiovascular stress coupled with minor oxygen dip. Recommendation: Cease physical work, perform deep breathing, or consult your linked primary physician immediately."
                    )}
                    {selectedCell.riskLevel === "High" && (
                      "Elevated heart rate variance and higher neurological stress index during business hours. Recommendation: Take a 10-minute mindfulness recess and rehydrate with at least 350ml water."
                    )}
                    {selectedCell.riskLevel === "Moderate" && (
                      "Moderate active baseline recorded. Fit within general metabolic parameters for active intervals. Recommendation: Maintain current workflow; check fluid balance."
                    )}
                    {selectedCell.riskLevel === "Low" && (
                      "Circadian baseline is fully optimal. Rest-state cardiovascular performance shows clean heart rate recovery indices. Recommendation: Vitals are perfect. Continue standard daily habits."
                    )}
                  </p>
                </div>

                <div className="flex items-center space-x-2 mt-4 pt-3 border-t border-slate-100">
                  <div className="h-5 w-5 rounded-full bg-slate-100 flex items-center justify-center shrink-0 text-slate-500">
                    {selectedCell.activityType === "Deep Sleep" ? <Moon className="h-3 w-3 text-purple-600" /> : <Flame className="h-3 w-3 text-amber-600" />}
                  </div>
                  <p className="text-[9px] font-mono text-slate-500 font-bold uppercase">
                    Chronobiological Classification: <span className="text-slate-800 font-extrabold">{selectedCell.activityType}</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Close Inspection button */}
            <div className="flex justify-end mt-4">
              <button
                onClick={() => setSelectedCell(null)}
                className="text-[10px] font-mono font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 transition-all cursor-pointer"
              >
                Close Snapshot
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="placeholder-panel"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="rounded-2xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400 font-mono"
          >
            Select any grid block to audit a specific date and time vital snapshot.
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
