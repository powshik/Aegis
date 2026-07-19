import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ResponsiveContainer, 
  ComposedChart, 
  Line, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  Area
} from "recharts";
import { 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  Heart, 
  Flame, 
  Info, 
  Sparkles, 
  ArrowUpRight, 
  Activity 
} from "lucide-react";

interface WeeklyDataPoint {
  day: string;
  shortDay: string;
  // Current Week values
  currentHeartRate: number;
  currentActivity: number; // in steps/active intensity
  // Previous Week values
  prevHeartRate: number;
  prevActivity: number;
}

export const WeeklyComparison: React.FC = () => {
  const [comparisonMetric, setComparisonMetric] = useState<"heartRate" | "activity" | "combined">("combined");
  const [timeframe, setTimeframe] = useState<"current-vs-last" | "bi-weekly">("current-vs-last");

  // Deterministic highly authentic health history data for trend analysis
  const chartData: WeeklyDataPoint[] = useMemo(() => {
    return [
      {
        day: "Monday",
        shortDay: "Mon",
        currentHeartRate: 72,
        currentActivity: 8400,
        prevHeartRate: 75,
        prevActivity: 7200,
      },
      {
        day: "Tuesday",
        shortDay: "Tue",
        currentHeartRate: 74,
        currentActivity: 9200,
        prevHeartRate: 78,
        prevActivity: 8100,
      },
      {
        day: "Wednesday",
        shortDay: "Wed",
        currentHeartRate: 68,
        currentActivity: 11000,
        prevHeartRate: 71,
        prevActivity: 9800,
      },
      {
        day: "Thursday",
        shortDay: "Thu",
        currentHeartRate: 71,
        currentActivity: 8700,
        prevHeartRate: 73,
        prevActivity: 10400,
      },
      {
        day: "Friday",
        shortDay: "Fri",
        currentHeartRate: 85, // Cardio day / elevated HR
        currentActivity: 12500,
        prevHeartRate: 80,
        prevActivity: 9100,
      },
      {
        day: "Saturday",
        shortDay: "Sat",
        currentHeartRate: 65, // Relaxed rest day
        currentActivity: 6800,
        prevHeartRate: 68,
        prevActivity: 7500,
      },
      {
        day: "Sunday",
        shortDay: "Sun",
        currentHeartRate: 63,
        currentActivity: 7400,
        prevHeartRate: 66,
        prevActivity: 6100,
      }
    ];
  }, []);

  // Compute key summarized comparison statistics
  const stats = useMemo(() => {
    const totalCurrentSteps = chartData.reduce((acc, d) => acc + d.currentActivity, 0);
    const totalPrevSteps = chartData.reduce((acc, d) => acc + d.prevActivity, 0);
    const avgCurrentHR = Math.round(chartData.reduce((acc, d) => acc + d.currentHeartRate, 0) / chartData.length);
    const avgPrevHR = Math.round(chartData.reduce((acc, d) => acc + d.prevHeartRate, 0) / chartData.length);

    const stepsDiffPct = ((totalCurrentSteps - totalPrevSteps) / totalPrevSteps) * 100;
    const hrDiffPct = ((avgCurrentHR - avgPrevHR) / avgPrevHR) * 100;

    return {
      totalCurrentSteps,
      totalPrevSteps,
      avgCurrentHR,
      avgPrevHR,
      stepsDiffPct,
      hrDiffPct
    };
  }, [chartData]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-6"
    >
      {/* Header and Toggle Controls */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono font-bold tracking-wider text-rose-600 uppercase">
              Long-term Trend Analysis
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-ping"></span>
          </div>
          <h3 className="text-base font-bold text-slate-900 tracking-tight uppercase mt-0.5">
            Weekly Performance Overlay
          </h3>
          <p className="text-[11px] text-slate-500 leading-relaxed max-w-xl">
            Compares average resting & active heart rates and total muscular activity indices (steps) against the preceding historical week.
          </p>
        </div>

        {/* Chart View selectors */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex border border-slate-200 bg-slate-50 rounded-2xl p-1">
            <button
              onClick={() => setComparisonMetric("combined")}
              className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                comparisonMetric === "combined"
                  ? "bg-white text-slate-900 shadow-sm border border-slate-200/50"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Combined Trend
            </button>
            <button
              onClick={() => setComparisonMetric("heartRate")}
              className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                comparisonMetric === "heartRate"
                  ? "bg-white text-slate-900 shadow-sm border border-slate-200/50"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Heart Rate avg
            </button>
            <button
              onClick={() => setComparisonMetric("activity")}
              className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                comparisonMetric === "activity"
                  ? "bg-white text-slate-900 shadow-sm border border-slate-200/50"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Activity Steps
            </button>
          </div>
        </div>
      </div>

      {/* Visual Analytics Grid: Metrics Insights and Recharts Canvas */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Left Column: Metric summary and comparative card decks */}
        <div className="xl:col-span-1 flex flex-col justify-between gap-4">
          {/* Card 1: Heart Rate Trend Analysis */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase text-slate-400">Heart Rate Avg</span>
              <Heart className="h-4 w-4 text-rose-500" />
            </div>
            
            <div className="space-y-1">
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-bold tracking-tight text-slate-950">{stats.avgCurrentHR}</span>
                <span className="text-[11px] text-slate-400 font-mono">bpm (This Week)</span>
              </div>
              <div className="text-[10px] text-slate-500 font-medium">
                Last week averaged <span className="font-bold text-slate-700">{stats.avgPrevHR} bpm</span>
              </div>
            </div>

            {/* Shift Indicators */}
            <div className={`flex items-center gap-1.5 text-[10px] font-mono font-bold px-2 py-1 rounded-lg w-max ${
              stats.avgCurrentHR < stats.avgPrevHR
                ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                : "bg-amber-50 text-amber-700 border border-amber-100"
            }`}>
              {stats.avgCurrentHR < stats.avgPrevHR ? (
                <>
                  <TrendingDown className="h-3 w-3" />
                  <span>Reduced by {Math.abs(stats.hrDiffPct).toFixed(1)}% (Optimal)</span>
                </>
              ) : (
                <>
                  <TrendingUp className="h-3 w-3" />
                  <span>Increased by {Math.abs(stats.hrDiffPct).toFixed(1)}%</span>
                </>
              )}
            </div>
          </div>

          {/* Card 2: Activity Steps Trend Analysis */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase text-slate-400">Total Steps Index</span>
              <Activity className="h-4 w-4 text-emerald-500" />
            </div>

            <div className="space-y-1">
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-bold tracking-tight text-slate-950">{(stats.totalCurrentSteps / 1000).toFixed(1)}k</span>
                <span className="text-[11px] text-slate-400 font-mono">Steps Total</span>
              </div>
              <div className="text-[10px] text-slate-500 font-medium">
                Last week accumulated <span className="font-bold text-slate-700">{(stats.totalPrevSteps / 1000).toFixed(1)}k steps</span>
              </div>
            </div>

            {/* Shift Indicators */}
            <div className={`flex items-center gap-1.5 text-[10px] font-mono font-bold px-2 py-1 rounded-lg w-max ${
              stats.stepsDiffPct >= 0
                ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                : "bg-rose-50 text-rose-700 border border-rose-100"
            }`}>
              {stats.stepsDiffPct >= 0 ? (
                <>
                  <TrendingUp className="h-3 w-3" />
                  <span>Gain of +{stats.stepsDiffPct.toFixed(1)}%</span>
                </>
              ) : (
                <>
                  <TrendingDown className="h-3 w-3" />
                  <span>Decline of {Math.abs(stats.stepsDiffPct).toFixed(1)}%</span>
                </>
              )}
            </div>
          </div>

          {/* Medical Clinical Insights Callout */}
          <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-3.5 space-y-1">
            <div className="flex items-center space-x-1.5 text-blue-700">
              <Sparkles className="h-3.5 w-3.5" />
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider">Clinical Insight</span>
            </div>
            <p className="text-[10px] text-blue-600/90 leading-relaxed font-medium">
              {stats.avgCurrentHR < stats.avgPrevHR && stats.stepsDiffPct > 0 ? (
                "Superb biological adaptation: Lower average resting heart rates alongside elevated physical steps indicate a positive cardiorespiratory recovery curve."
              ) : (
                "Circadian variance observed. Sustaining a high volume of workout minutes paired with restorative sleep of 7.5+ hours is advised to reduce resting heart rate baselines."
              )}
            </p>
          </div>
        </div>

        {/* Right Column (Col Span 3): Recharts Overlay Visualizations */}
        <div className="xl:col-span-3 border border-slate-200/80 rounded-2xl bg-slate-50/20 p-4 relative">
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 15, right: 5, left: -20, bottom: 5 }}>
                <defs>
                  <linearGradient id="gradientCurrentHR" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="gradientPrevHR" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.05}/>
                    <stop offset="95%" stopColor="#94a3b8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis 
                  dataKey="shortDay" 
                  stroke="#94a3b8" 
                  fontSize={10} 
                  fontWeight="bold"
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  yAxisId="hr"
                  stroke="#ef4444" 
                  fontSize={9} 
                  fontWeight="bold"
                  domain={["dataMin - 5", "dataMax + 5"]}
                  tickLine={false}
                  axisLine={false}
                  label={{ value: "Heart Rate (bpm)", angle: -90, position: "insideLeft", offset: 10, fill: "#ef4444", fontSize: 9, fontWeight: "bold" }}
                />
                <YAxis 
                  yAxisId="activity"
                  orientation="right"
                  stroke="#10b981" 
                  fontSize={9} 
                  fontWeight="bold"
                  domain={[0, "dataMax + 2000"]}
                  tickLine={false}
                  axisLine={false}
                  label={{ value: "Steps walked", angle: 90, position: "insideRight", offset: 10, fill: "#10b981", fontSize: 9, fontWeight: "bold" }}
                />
                
                {/* Custom Tooltip */}
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1e293b', 
                    borderColor: '#334155', 
                    borderRadius: '16px', 
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    color: '#f8fafc'
                  }} 
                  labelStyle={{ color: '#94a3b8', fontSize: '10px', fontWeight: 'bold', fontFamily: 'monospace' }} 
                  itemStyle={{ fontSize: '11px', padding: '1px 0' }}
                />
                <Legend 
                  verticalAlign="top" 
                  height={36} 
                  iconType="circle"
                  wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}
                />

                {/* Combined/Heart Rate view renders both Lines */}
                {(comparisonMetric === "combined" || comparisonMetric === "heartRate") && (
                  <>
                    {/* Previous Week HR Area Overlay */}
                    <Area 
                      yAxisId="hr"
                      type="monotone" 
                      dataKey="prevHeartRate" 
                      name="Previous Week HR" 
                      stroke="#94a3b8" 
                      strokeWidth={2.5} 
                      strokeDasharray="4 4"
                      fill="url(#gradientPrevHR)" 
                      dot={{ r: 3, stroke: '#94a3b8', strokeWidth: 1 }}
                    />
                    {/* Current Week HR Area Overlay */}
                    <Area 
                      yAxisId="hr"
                      type="monotone" 
                      dataKey="currentHeartRate" 
                      name="Current Week HR" 
                      stroke="#ef4444" 
                      strokeWidth={3.5} 
                      fill="url(#gradientCurrentHR)" 
                      dot={{ r: 4, fill: '#ef4444', strokeWidth: 2 }}
                    />
                  </>
                )}

                {/* Combined/Activity view renders both Bars */}
                {(comparisonMetric === "combined" || comparisonMetric === "activity") && (
                  <>
                    <Bar 
                      yAxisId="activity"
                      dataKey="prevActivity" 
                      name="Previous Week Steps" 
                      fill="#cbd5e1" 
                      opacity={0.4}
                      barSize={12} 
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar 
                      yAxisId="activity"
                      dataKey="currentActivity" 
                      name="Current Week Steps" 
                      fill="#10b981" 
                      opacity={0.85}
                      barSize={12} 
                      radius={[4, 4, 0, 0]}
                    />
                  </>
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Floating explanation pill */}
          <div className="absolute top-4 right-4 flex items-center space-x-1.5 bg-white/80 backdrop-blur-md border border-slate-200/60 px-2.5 py-1 rounded-full text-[9px] font-mono text-slate-500 shadow-sm">
            <Info className="h-3 w-3 text-slate-400" />
            <span>Dual-axis overlay scaling enabled.</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
