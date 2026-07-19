import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Flame, 
  Droplet, 
  Activity, 
  Plus, 
  Minus, 
  Edit3, 
  Check, 
  Sparkles, 
  RotateCcw,
  Trophy,
  Compass
} from "lucide-react";

interface GoalState {
  stepsTarget: number;
  stepsCurrent: number;
  waterTarget: number; // in ml or cups (let's use ml, e.g. 2500 ml, with 250ml increments)
  waterCurrent: number;
  activeTarget: number; // in minutes
  activeCurrent: number;
}

const DEFAULT_GOALS: GoalState = {
  stepsTarget: 10000,
  stepsCurrent: 6400,
  waterTarget: 2500,
  waterCurrent: 1250,
  activeTarget: 45,
  activeCurrent: 20
};

export const HealthGoals: React.FC = () => {
  const [goals, setGoals] = useState<GoalState>(() => {
    const saved = localStorage.getItem("aegis_health_goals");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEFAULT_GOALS;
      }
    }
    return DEFAULT_GOALS;
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editState, setEditState] = useState<Omit<GoalState, "stepsCurrent" | "waterCurrent" | "activeCurrent">>({
    stepsTarget: goals.stepsTarget,
    waterTarget: goals.waterTarget,
    activeTarget: goals.activeTarget
  });

  // Keep localStorage updated
  useEffect(() => {
    localStorage.setItem("aegis_health_goals", JSON.stringify(goals));
  }, [goals]);

  const handleSaveTargets = (e: React.FormEvent) => {
    e.preventDefault();
    setGoals(prev => ({
      ...prev,
      stepsTarget: Math.max(1000, editState.stepsTarget),
      waterTarget: Math.max(500, editState.waterTarget),
      activeTarget: Math.max(5, editState.activeTarget)
    }));
    setIsEditing(false);
  };

  const incrementMetric = (key: "stepsCurrent" | "waterCurrent" | "activeCurrent", step: number) => {
    setGoals(prev => ({
      ...prev,
      [key]: Math.max(0, prev[key] + step)
    }));
  };

  const resetProgress = () => {
    if (window.confirm("Do you want to reset today's goal progress to zero? Your targets will be kept.")) {
      setGoals(prev => ({
        ...prev,
        stepsCurrent: 0,
        waterCurrent: 0,
        activeCurrent: 0
      }));
    }
  };

  // Helper percentage calculation
  const getPercent = (current: number, target: number) => {
    return Math.min(100, Math.round((current / target) * 100));
  };

  const stepsPct = getPercent(goals.stepsCurrent, goals.stepsTarget);
  const waterPct = getPercent(goals.waterCurrent, goals.waterTarget);
  const activePct = getPercent(goals.activeCurrent, goals.activeTarget);

  const allGoalsCompleted = stepsPct >= 100 && waterPct >= 100 && activePct >= 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-6"
    >
      {/* Header section with Reset/Edit Goals triggers */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono font-bold tracking-wider text-emerald-600 uppercase">
              Tactical Wellness Core
            </span>
            <Compass className="h-3.5 w-3.5 text-emerald-500" />
          </div>
          <h3 className="text-base font-bold text-slate-900 tracking-tight uppercase mt-0.5">
            Daily Biometric Targets
          </h3>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Configure dynamic physical targets, record physical gains, and analyze your current circadian recovery stats.
          </p>
        </div>

        {/* Buttons for customization */}
        <div className="flex items-center space-x-2 self-stretch sm:self-auto justify-end">
          <button
            onClick={resetProgress}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
            title="Reset Daily Logs"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              setEditState({
                stepsTarget: goals.stepsTarget,
                waterTarget: goals.waterTarget,
                activeTarget: goals.activeTarget
              });
              setIsEditing(!isEditing);
            }}
            className={`flex items-center space-x-1.5 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all border cursor-pointer ${
              isEditing 
                ? "bg-slate-900 text-white border-slate-900" 
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
            }`}
          >
            <Edit3 className="h-3 w-3" />
            <span>Configure Targets</span>
          </button>
        </div>
      </div>

      {/* Editing targets panel */}
      <AnimatePresence>
        {isEditing && (
          <motion.form
            onSubmit={handleSaveTargets}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-slate-50/50 rounded-2xl border border-slate-200/80 p-5 overflow-hidden space-y-4"
          >
            <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400 flex items-center space-x-1.5 pb-2 border-b border-slate-100">
              <Sparkles className="h-3 w-3 text-emerald-500" />
              <span>Target Configuration Panel</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Steps target field */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-extrabold uppercase text-slate-600 flex items-center gap-1">
                  <Activity className="h-3 w-3 text-emerald-500" /> Daily Steps Target
                </label>
                <input
                  type="number"
                  value={editState.stepsTarget}
                  onChange={e => setEditState(prev => ({ ...prev, stepsTarget: parseInt(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 text-xs font-mono font-bold bg-white border border-slate-200 rounded-xl focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                />
              </div>

              {/* Water target field */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-extrabold uppercase text-slate-600 flex items-center gap-1">
                  <Droplet className="h-3 w-3 text-blue-500" /> Water Volume (ml)
                </label>
                <input
                  type="number"
                  value={editState.waterTarget}
                  onChange={e => setEditState(prev => ({ ...prev, waterTarget: parseInt(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 text-xs font-mono font-bold bg-white border border-slate-200 rounded-xl focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>

              {/* Active target field */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-extrabold uppercase text-slate-600 flex items-center gap-1">
                  <Flame className="h-3 w-3 text-amber-500" /> Active Duration (min)
                </label>
                <input
                  type="number"
                  value={editState.activeTarget}
                  onChange={e => setEditState(prev => ({ ...prev, activeTarget: parseInt(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 text-xs font-mono font-bold bg-white border border-slate-200 rounded-xl focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-xl bg-slate-900 hover:bg-slate-800 text-white transition-all flex items-center space-x-1 cursor-pointer"
              >
                <Check className="h-3 w-3" />
                <span>Apply Metrics</span>
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Goal completion full state alert */}
      {allGoalsCompleted && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-emerald-50 border border-emerald-200/60 rounded-2xl p-4 flex items-center space-x-3 text-emerald-800"
        >
          <div className="h-10 w-10 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
            <Trophy className="h-5 w-5 animate-bounce" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1">
              Perfect Circadian Calibration
              <Sparkles className="h-3.5 w-3.5 text-emerald-600 animate-pulse" />
            </h4>
            <p className="text-[11px] text-emerald-700 leading-tight">
              All daily biometric benchmarks are fully accomplished. Your metabolic recovery indices are working at peak performance.
            </p>
          </div>
        </motion.div>
      )}

      {/* Interactive Metrical Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1: Steps Tracker */}
        <div className="border border-slate-200/80 rounded-2xl p-5 space-y-4 hover:shadow-sm transition-all duration-200">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                <Activity className="h-4 w-4" />
              </div>
              <div>
                <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest block">Metrics Core</span>
                <span className="text-xs font-bold text-slate-800 uppercase">Steps Logged</span>
              </div>
            </div>
            <span className="text-xs font-mono font-extrabold text-emerald-600 bg-emerald-50/50 px-2 py-0.5 rounded-md">
              {stepsPct}%
            </span>
          </div>

          {/* Large display index */}
          <div className="space-y-1">
            <div className="text-2xl font-bold tracking-tight text-slate-900">
              {goals.stepsCurrent.toLocaleString()}
              <span className="text-xs text-slate-400 font-mono font-bold block mt-0.5">Target: {goals.stepsTarget.toLocaleString()} steps</span>
            </div>
          </div>

          {/* Progress visualizer */}
          <div className="space-y-1.5">
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stepsPct}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className={`h-full rounded-full ${stepsPct >= 100 ? "bg-emerald-500" : "bg-emerald-400"}`}
              />
            </div>
            <div className="flex justify-between text-[9px] font-mono text-slate-400 font-bold">
              <span>0%</span>
              <span>100%</span>
            </div>
          </div>

          {/* Tactical micro-increments */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-50">
            <span className="text-[9px] font-mono text-slate-400 font-bold uppercase">Manual Adjust:</span>
            <div className="flex items-center space-x-1.5">
              <button
                onClick={() => incrementMetric("stepsCurrent", -500)}
                className="h-7 w-7 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 flex items-center justify-center transition-all cursor-pointer"
              >
                <Minus className="h-3 w-3" />
              </button>
              <button
                onClick={() => incrementMetric("stepsCurrent", 500)}
                className="h-7 w-7 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 flex items-center justify-center transition-all cursor-pointer"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Card 2: Water Intake Tracker */}
        <div className="border border-slate-200/80 rounded-2xl p-5 space-y-4 hover:shadow-sm transition-all duration-200">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                <Droplet className="h-4 w-4" />
              </div>
              <div>
                <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest block">Tissue Hydration</span>
                <span className="text-xs font-bold text-slate-800 uppercase">Water Intake</span>
              </div>
            </div>
            <span className="text-xs font-mono font-extrabold text-blue-600 bg-blue-50/50 px-2 py-0.5 rounded-md">
              {waterPct}%
            </span>
          </div>

          {/* Large display index */}
          <div className="space-y-1">
            <div className="text-2xl font-bold tracking-tight text-slate-900">
              {goals.waterCurrent.toLocaleString()} <span className="text-xs text-slate-500 font-medium">ml</span>
              <span className="text-xs text-slate-400 font-mono font-bold block mt-0.5">Target: {goals.waterTarget.toLocaleString()} ml</span>
            </div>
          </div>

          {/* Progress visualizer */}
          <div className="space-y-1.5">
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${waterPct}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className={`h-full rounded-full ${waterPct >= 100 ? "bg-blue-500" : "bg-blue-400"}`}
              />
            </div>
            <div className="flex justify-between text-[9px] font-mono text-slate-400 font-bold">
              <span>0%</span>
              <span>100%</span>
            </div>
          </div>

          {/* Tactical micro-increments */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-50">
            <span className="text-[9px] font-mono text-slate-400 font-bold uppercase">Add Glass (250ml):</span>
            <div className="flex items-center space-x-1.5">
              <button
                onClick={() => incrementMetric("waterCurrent", -250)}
                className="h-7 w-7 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 flex items-center justify-center transition-all cursor-pointer"
              >
                <Minus className="h-3 w-3" />
              </button>
              <button
                onClick={() => incrementMetric("waterCurrent", 250)}
                className="h-7 w-7 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 flex items-center justify-center transition-all cursor-pointer"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Card 3: Active Minutes Tracker */}
        <div className="border border-slate-200/80 rounded-2xl p-5 space-y-4 hover:shadow-sm transition-all duration-200">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
                <Flame className="h-4 w-4" />
              </div>
              <div>
                <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest block">Circadian Exercise</span>
                <span className="text-xs font-bold text-slate-800 uppercase">Active Duration</span>
              </div>
            </div>
            <span className="text-xs font-mono font-extrabold text-amber-600 bg-amber-50/50 px-2 py-0.5 rounded-md">
              {activePct}%
            </span>
          </div>

          {/* Large display index */}
          <div className="space-y-1">
            <div className="text-2xl font-bold tracking-tight text-slate-900">
              {goals.activeCurrent} <span className="text-xs text-slate-500 font-medium">min</span>
              <span className="text-xs text-slate-400 font-mono font-bold block mt-0.5">Target: {goals.activeTarget} minutes</span>
            </div>
          </div>

          {/* Progress visualizer */}
          <div className="space-y-1.5">
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${activePct}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className={`h-full rounded-full ${activePct >= 100 ? "bg-amber-500" : "bg-amber-400"}`}
              />
            </div>
            <div className="flex justify-between text-[9px] font-mono text-slate-400 font-bold">
              <span>0%</span>
              <span>100%</span>
            </div>
          </div>

          {/* Tactical micro-increments */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-50">
            <span className="text-[9px] font-mono text-slate-400 font-bold uppercase">Add Session (5m):</span>
            <div className="flex items-center space-x-1.5">
              <button
                onClick={() => incrementMetric("activeCurrent", -5)}
                className="h-7 w-7 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 flex items-center justify-center transition-all cursor-pointer"
              >
                <Minus className="h-3 w-3" />
              </button>
              <button
                onClick={() => incrementMetric("activeCurrent", 5)}
                className="h-7 w-7 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 flex items-center justify-center transition-all cursor-pointer"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
};
