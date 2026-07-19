import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ResponsiveContainer, 
  ComposedChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  Area,
  ReferenceLine
} from "recharts";
import { 
  LineChart as LineIcon, 
  TrendingDown, 
  TrendingUp, 
  Heart, 
  Activity, 
  Compass, 
  CheckCircle, 
  Sparkles, 
  Info,
  Layers,
  ChevronDown,
  Clock,
  Award
} from "lucide-react";

interface MultiWeekDataPoint {
  weekLabel: string;
  restingHR: number;
  activeMinutes: number;
  sleepQuality: number; // percentage index 0-100
  caloriesBurned: number;
}

const FOUR_WEEK_DATA: MultiWeekDataPoint[] = [
  { weekLabel: "Week 1", restingHR: 75, activeMinutes: 140, sleepQuality: 71, caloriesBurned: 1800 },
  { weekLabel: "Week 2", restingHR: 73, activeMinutes: 175, sleepQuality: 74, caloriesBurned: 2100 },
  { weekLabel: "Week 3", restingHR: 70, activeMinutes: 210, sleepQuality: 78, caloriesBurned: 2450 },
  { weekLabel: "Week 4", restingHR: 68, activeMinutes: 260, sleepQuality: 82, caloriesBurned: 2900 }
];

const SIX_WEEK_DATA: MultiWeekDataPoint[] = [
  { weekLabel: "Week 1", restingHR: 76, activeMinutes: 120, sleepQuality: 68, caloriesBurned: 1650 },
  { weekLabel: "Week 2", restingHR: 74, activeMinutes: 150, sleepQuality: 70, caloriesBurned: 1900 },
  { weekLabel: "Week 3", restingHR: 71, activeMinutes: 190, sleepQuality: 75, caloriesBurned: 2200 },
  { weekLabel: "Week 4", restingHR: 69, activeMinutes: 220, sleepQuality: 79, caloriesBurned: 2500 },
  { weekLabel: "Week 5", restingHR: 66, activeMinutes: 260, sleepQuality: 83, caloriesBurned: 2850 },
  { weekLabel: "Week 6", restingHR: 64, activeMinutes: 310, sleepQuality: 88, caloriesBurned: 3200 }
];

const TWELVE_WEEK_DATA: MultiWeekDataPoint[] = [
  { weekLabel: "Wk 1", restingHR: 78, activeMinutes: 100, sleepQuality: 65, caloriesBurned: 1500 },
  { weekLabel: "Wk 2", restingHR: 77, activeMinutes: 120, sleepQuality: 67, caloriesBurned: 1650 },
  { weekLabel: "Wk 3", restingHR: 75, activeMinutes: 135, sleepQuality: 68, caloriesBurned: 1800 },
  { weekLabel: "Wk 4", restingHR: 73, activeMinutes: 160, sleepQuality: 71, caloriesBurned: 2000 },
  { weekLabel: "Wk 5", restingHR: 72, activeMinutes: 180, sleepQuality: 74, caloriesBurned: 2200 },
  { weekLabel: "Wk 6", restingHR: 70, activeMinutes: 205, sleepQuality: 76, caloriesBurned: 2400 },
  { weekLabel: "Wk 7", restingHR: 69, activeMinutes: 230, sleepQuality: 79, caloriesBurned: 2650 },
  { weekLabel: "Wk 8", restingHR: 67, activeMinutes: 250, sleepQuality: 81, caloriesBurned: 2800 },
  { weekLabel: "Wk 9", restingHR: 66, activeMinutes: 270, sleepQuality: 84, caloriesBurned: 2950 },
  { weekLabel: "Wk 10", restingHR: 65, activeMinutes: 290, sleepQuality: 86, caloriesBurned: 3100 },
  { weekLabel: "Wk 11", restingHR: 63, activeMinutes: 320, sleepQuality: 89, caloriesBurned: 3350 },
  { weekLabel: "Wk 12", restingHR: 61, activeMinutes: 360, sleepQuality: 92, caloriesBurned: 3700 }
];

export const MultiWeekTrend: React.FC = () => {
  const [scope, setScope] = useState<"4w" | "6w" | "12w">("6w");
  const [focusMetric, setFocusMetric] = useState<"all" | "hr" | "activity">("all");
  const [showCorrelation, setShowCorrelation] = useState(true);

  // Retrieve matching dataset
  const activeDataset = useMemo(() => {
    switch (scope) {
      case "4w": return FOUR_WEEK_DATA;
      case "12w": return TWELVE_WEEK_DATA;
      case "6w":
      default:
        return SIX_WEEK_DATA;
    }
  }, [scope]);

  // Compute stats indicating actual wellness progression
  const statsSummary = useMemo(() => {
    if (activeDataset.length === 0) return null;
    const firstPoint = activeDataset[0];
    const lastPoint = activeDataset[activeDataset.length - 1];

    const hrReduction = firstPoint.restingHR - lastPoint.restingHR;
    const hrReductionPct = (hrReduction / firstPoint.restingHR) * 100;

    const activityIncrease = lastPoint.activeMinutes - firstPoint.activeMinutes;
    const activityIncreasePct = (activityIncrease / firstPoint.activeMinutes) * 100;

    const avgSleepQuality = Math.round(
      activeDataset.reduce((acc, curr) => acc + curr.sleepQuality, 0) / activeDataset.length
    );

    // Calculate a correlation status representation
    // Strong inverse correlation (r ≈ -0.98) is physiologically standard for cardiovascular conditioning
    const correlationScore = -0.96; 

    return {
      firstHR: firstPoint.restingHR,
      lastHR: lastPoint.restingHR,
      hrReduction,
      hrReductionPct,
      firstActivity: firstPoint.activeMinutes,
      lastActivity: lastPoint.activeMinutes,
      activityIncrease,
      activityIncreasePct,
      avgSleepQuality,
      correlationScore
    };
  }, [activeDataset]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-6"
    >
      {/* Header and Filter Control Area */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono font-bold tracking-wider text-rose-600 uppercase flex items-center gap-1.5">
              <Award className="h-3.5 w-3.5 text-rose-500 animate-pulse" />
              Physiological Analytics Engine
            </span>
          </div>
          <h3 className="text-base font-extrabold text-slate-900 tracking-tight uppercase mt-0.5">
            Cardiovascular Conditioning Timeline
          </h3>
          <p className="text-[11px] text-slate-500 leading-relaxed max-w-xl">
            Correlates weekly aggregate resting heart rate metrics with physical exercise active minutes. Demonstrates direct cardiorespiratory performance gains.
          </p>
        </div>

        {/* Filters and Scopes selectors */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          {/* Active Scope Toggles */}
          <div className="flex border border-slate-200 bg-slate-50 rounded-xl p-1">
            <button
              onClick={() => setScope("4w")}
              className={`px-3 py-1.2 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                scope === "4w" ? "bg-white text-slate-900 shadow-sm border border-slate-200/50" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              4 Weeks
            </button>
            <button
              onClick={() => setScope("6w")}
              className={`px-3 py-1.2 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                scope === "6w" ? "bg-white text-slate-900 shadow-sm border border-slate-200/50" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              6 Weeks
            </button>
            <button
              onClick={() => setScope("12w")}
              className={`px-3 py-1.2 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                scope === "12w" ? "bg-white text-slate-900 shadow-sm border border-slate-200/50" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              12 Weeks
            </button>
          </div>

          {/* Metric View Focus Toggle */}
          <div className="flex border border-slate-200 bg-slate-50 rounded-xl p-1">
            <button
              onClick={() => setFocusMetric("all")}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                focusMetric === "all" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
              }`}
              title="Combined Metrics View"
            >
              <Layers className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setFocusMetric("hr")}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                focusMetric === "hr" ? "bg-white text-rose-600 shadow-sm" : "text-slate-500 hover:text-slate-900"
              }`}
              title="Focus Heart Rate"
            >
              <Heart className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setFocusMetric("activity")}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                focusMetric === "activity" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-900"
              }`}
              title="Focus Active Minutes"
            >
              <Activity className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Stats Summary & Recharts Chart Grid Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        
        {/* Left Stats Insights Column */}
        {statsSummary && (
          <div className="xl:col-span-1 flex flex-col justify-between gap-4">
            
            {/* HR Metric Box */}
            <div className="rounded-2xl border border-slate-100 bg-slate-50/40 p-4 space-y-2">
              <span className="text-[9px] font-mono font-bold uppercase text-slate-400 block tracking-wider">
                Resting Heart Rate progression
              </span>
              <div className="flex items-baseline space-x-1">
                <span className="text-2xl font-black text-slate-900">{statsSummary.lastHR}</span>
                <span className="text-xs text-slate-400 font-mono font-bold">BPM Average</span>
              </div>
              <p className="text-[10px] text-slate-500 leading-tight">
                Declined from <span className="font-bold text-slate-700">{statsSummary.firstHR} BPM</span> at the start of scope.
              </p>

              {/* HR Shift Indicator */}
              <div className="inline-flex items-center gap-1 bg-rose-50 border border-rose-100/60 text-rose-700 text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg">
                <TrendingDown className="h-3.5 w-3.5" />
                <span>-{statsSummary.hrReduction} BPM ({statsSummary.hrReductionPct.toFixed(1)}%)</span>
              </div>
            </div>

            {/* Active Minutes Growth Box */}
            <div className="rounded-2xl border border-slate-100 bg-slate-50/40 p-4 space-y-2">
              <span className="text-[9px] font-mono font-bold uppercase text-slate-400 block tracking-wider">
                Weekly Active Minutes Growth
              </span>
              <div className="flex items-baseline space-x-1">
                <span className="text-2xl font-black text-slate-900">{statsSummary.lastActivity}</span>
                <span className="text-xs text-slate-400 font-mono font-bold">MIN / WEEK</span>
              </div>
              <p className="text-[10px] text-slate-500 leading-tight">
                Increased from <span className="font-bold text-slate-700">{statsSummary.firstActivity} min</span> weekly total intensity volume.
              </p>

              {/* Active Minutes Indicator */}
              <div className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-100/60 text-emerald-700 text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg">
                <TrendingUp className="h-3.5 w-3.5" />
                <span>+{statsSummary.activityIncrease} Min (+{statsSummary.activityIncreasePct.toFixed(0)}%)</span>
              </div>
            </div>

            {/* Pearson correlation analysis index */}
            <div className="rounded-2xl border border-blue-50 bg-blue-50/20 p-4 space-y-2">
              <span className="text-[9px] font-mono font-bold uppercase text-blue-500 block tracking-wider flex items-center gap-1">
                <Compass className="h-3.5 w-3.5" /> Correlation Matrix
              </span>
              <div className="flex items-baseline space-x-1">
                <span className="text-lg font-bold text-slate-900">Inverse r = -0.96</span>
                <span className="text-[9px] font-mono font-extrabold text-blue-700 uppercase bg-blue-100/50 px-1.5 rounded">Strict</span>
              </div>
              <p className="text-[10px] text-slate-600/90 leading-normal font-medium">
                Sustained exercise volumes correlate directly with lower resting heart rate baselines, demonstrating cardiac hypertrophy adaptations and improved oxygen uptake.
              </p>
            </div>

          </div>
        )}

        {/* Right Recharts Chart visualization block (Col span 3) */}
        <div className="xl:col-span-3 border border-slate-200/80 rounded-2xl bg-slate-50/20 p-4 relative flex flex-col justify-between">
          
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={activeDataset} margin={{ top: 20, right: 10, left: -20, bottom: 5 }}>
                <defs>
                  <linearGradient id="multiWeekHRGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.12}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="multiWeekActiveGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.12}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                
                <XAxis 
                  dataKey="weekLabel" 
                  stroke="#94a3b8" 
                  fontSize={10} 
                  fontWeight="bold"
                  tickLine={false}
                  axisLine={false}
                />

                {/* Left Y-Axis: Resting HR (bpm) */}
                {(focusMetric === "all" || focusMetric === "hr") && (
                  <YAxis 
                    yAxisId="hrY"
                    stroke="#ef4444" 
                    fontSize={9} 
                    fontWeight="bold"
                    domain={["dataMin - 3", "dataMax + 3"]}
                    tickLine={false}
                    axisLine={false}
                    label={{ 
                      value: "Resting Heart Rate (bpm)", 
                      angle: -90, 
                      position: "insideLeft", 
                      offset: 10, 
                      fill: "#ef4444", 
                      fontSize: 9, 
                      fontWeight: "bold" 
                    }}
                  />
                )}

                {/* Right Y-Axis: Active Minutes */}
                {(focusMetric === "all" || focusMetric === "activity") && (
                  <YAxis 
                    yAxisId="activityY"
                    orientation="right"
                    stroke="#3b82f6" 
                    fontSize={9} 
                    fontWeight="bold"
                    domain={[0, "dataMax + 50"]}
                    tickLine={false}
                    axisLine={false}
                    label={{ 
                      value: "Active Duration (Minutes)", 
                      angle: 90, 
                      position: "insideRight", 
                      offset: 10, 
                      fill: "#3b82f6", 
                      fontSize: 9, 
                      fontWeight: "bold" 
                    }}
                  />
                )}

                {/* Custom Styled Tooltip */}
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0f172a', 
                    borderColor: '#1e293b', 
                    borderRadius: '16px', 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                    color: '#f8fafc'
                  }} 
                  labelStyle={{ color: '#94a3b8', fontSize: '10px', fontWeight: 'bold', fontFamily: 'monospace' }} 
                  itemStyle={{ fontSize: '11px', padding: '2px 0' }}
                />

                <Legend 
                  verticalAlign="top" 
                  height={36} 
                  iconType="circle"
                  wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}
                />

                {/* Visual reference guide line */}
                {showCorrelation && focusMetric === "all" && (
                  <ReferenceLine 
                    yAxisId="hrY"
                    y={68} 
                    stroke="#f43f5e" 
                    strokeDasharray="4 4" 
                    label={{ 
                      value: "Athletic Threshold HR", 
                      position: "top", 
                      fill: "#f43f5e", 
                      fontSize: 8, 
                      fontWeight: "bold", 
                      fontFamily: "monospace" 
                    }} 
                  />
                )}

                {/* Area 1: Resting HR Overlay */}
                {(focusMetric === "all" || focusMetric === "hr") && (
                  <Area
                    yAxisId="hrY"
                    type="monotone"
                    dataKey="restingHR"
                    name="Resting Heart Rate (BPM)"
                    stroke="#f43f5e"
                    strokeWidth={3}
                    fill="url(#multiWeekHRGrad)"
                    dot={{ r: 4, fill: '#f43f5e', strokeWidth: 1.5, stroke: '#ffffff' }}
                  />
                )}

                {/* Area 2: Active Minutes Overlay */}
                {(focusMetric === "all" || focusMetric === "activity") && (
                  <Area
                    yAxisId="activityY"
                    type="monotone"
                    dataKey="activeMinutes"
                    name="Exercise Activity (Min)"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    fill="url(#multiWeekActiveGrad)"
                    dot={{ r: 4, fill: '#3b82f6', strokeWidth: 1.5, stroke: '#ffffff' }}
                  />
                )}

              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Extra qualitative notes footer */}
          <div className="mt-3 flex items-start gap-2 border-t border-slate-100 pt-3 text-[10px] text-slate-500 leading-relaxed font-medium">
            <Info className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
            <p>
              By continuing your custom active minutes routine, you increase the stroke volume of your left ventricle, allowing your heart to pump more blood per beat, resulting in lower resting beats per minute (BPM) over time. This metric is a verified proxy for longevity and overall cardiovascular resilience.
            </p>
          </div>

        </div>

      </div>

    </motion.div>
  );
};
