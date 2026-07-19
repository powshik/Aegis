import React, { useState, useEffect } from "react";
import { 
  Play, 
  Pause, 
  Settings, 
  UploadCloud, 
  Download, 
  CheckCircle, 
  AlertTriangle,
  Flame,
  Heart,
  Droplet,
  Thermometer,
  Wind,
  ShieldCheck,
  ShieldAlert,
  Info
} from "lucide-react";
import { HealthRecord } from "../types";

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  validatedRecord: HealthRecord;
}

export const validateSensorData = (record: HealthRecord): ValidationResult => {
  const errors: string[] = [];
  const validated = { ...record };

  // Heart Rate physiological validation [30, 220] bpm
  if (record.heartRate < 30 || record.heartRate > 220) {
    errors.push(`Heart Rate (${record.heartRate} bpm) is outside the safe human limits [30-220]. Clamping to safe boundaries.`);
    validated.heartRate = Math.max(30, Math.min(220, record.heartRate));
  }

  // SpO2 physiological validation [50, 100] %
  if (record.spo2 < 50 || record.spo2 > 100) {
    errors.push(`Oxygen Saturation (${record.spo2}%) is outside safe human limits [50-100]. Clamping to safe boundaries.`);
    validated.spo2 = Math.max(50, Math.min(100, record.spo2));
  }

  // Body Temp physiological validation [33.0, 43.0] °C
  if (record.bodyTemperature < 33.0 || record.bodyTemperature > 43.0) {
    errors.push(`Body Temperature (${record.bodyTemperature}°C) is outside safe human limits [33.0-43.0]. Clamping to safe boundaries.`);
    validated.bodyTemperature = Math.max(33.0, Math.min(43.0, record.bodyTemperature));
  }

  // Systolic BP physiological validation [70, 240] mmHg
  if (record.bloodPressureSystolic < 70 || record.bloodPressureSystolic > 240) {
    errors.push(`BP Systolic (${record.bloodPressureSystolic} mmHg) is outside safe human limits [70-240]. Clamping to safe boundaries.`);
    validated.bloodPressureSystolic = Math.max(70, Math.min(240, record.bloodPressureSystolic));
  }

  // Diastolic BP physiological validation [40, 150] mmHg
  if (record.bloodPressureDiastolic < 40 || record.bloodPressureDiastolic > 150) {
    errors.push(`BP Diastolic (${record.bloodPressureDiastolic} mmHg) is outside safe human limits [40-150]. Clamping to safe boundaries.`);
    validated.bloodPressureDiastolic = Math.max(40, Math.min(150, record.bloodPressureDiastolic));
  }

  // Ensure Diastolic is strictly less than Systolic
  if (validated.bloodPressureDiastolic >= validated.bloodPressureSystolic) {
    errors.push(`BP Diastolic (${validated.bloodPressureDiastolic} mmHg) cannot be equal to or greater than Systolic (${validated.bloodPressureSystolic} mmHg). Adjusting Diastolic to be physiological.`);
    validated.bloodPressureDiastolic = Math.max(40, validated.bloodPressureSystolic - 15);
  }

  // Respiration Rate physiological validation [4, 60] breaths/min
  if (record.respirationRate < 4 || record.respirationRate > 60) {
    errors.push(`Respiration Rate (${record.respirationRate} breaths/m) is outside safe human limits [4-60]. Clamping to safe boundaries.`);
    validated.respirationRate = Math.max(4, Math.min(60, record.respirationRate));
  }

  // Stress level validation [0, 100] %
  if (record.stressLevel < 0 || record.stressLevel > 100) {
    errors.push(`Stress Level (${record.stressLevel}%) is out of bounds [0-100]. Clamping to safe boundaries.`);
    validated.stressLevel = Math.max(0, Math.min(100, record.stressLevel));
  }

  return {
    isValid: errors.length === 0,
    errors,
    validatedRecord: validated
  };
};

interface SensorSimulatorProps {
  currentRecord: HealthRecord;
  setCurrentRecord: React.Dispatch<React.SetStateAction<HealthRecord>>;
  onNewRecordGenerated: (record: HealthRecord) => void;
}

export const SensorSimulator: React.FC<SensorSimulatorProps> = ({
  currentRecord,
  setCurrentRecord,
  onNewRecordGenerated
}) => {
  const [isLive, setIsLive] = useState(true);
  const [simulationFrequency, setSimulationFrequency] = useState(4); // seconds
  const [customHR, setCustomHR] = useState(currentRecord.heartRate);
  const [customBPSystolic, setCustomBPSystolic] = useState(currentRecord.bloodPressureSystolic);
  const [customBPDiastolic, setCustomBPDiastolic] = useState(currentRecord.bloodPressureDiastolic);
  const [customSpO2, setCustomSpO2] = useState(currentRecord.spo2);
  const [customTemp, setCustomTemp] = useState(currentRecord.bodyTemperature);
  const [customRespiration, setCustomRespiration] = useState(currentRecord.respirationRate);
  const [customStress, setCustomStress] = useState(currentRecord.stressLevel);
  const [customHydration, setCustomHydration] = useState(currentRecord.hydrationMl);
  const [customSteps, setCustomSteps] = useState(currentRecord.steps);
  const [customCalories, setCustomCalories] = useState(currentRecord.calories);

  const [scenario, setScenario] = useState<string>("nominal");
  const [notification, setNotification] = useState<string | null>(null);
  const [validationReport, setValidationReport] = useState<{
    isValid: boolean;
    errors: string[];
    timestamp: string;
  }>({
    isValid: true,
    errors: [],
    timestamp: new Date().toLocaleTimeString()
  });

  // Sync inputs with state when a scenario changes or currentRecord changes
  const syncSlidersWithRecord = (record: HealthRecord) => {
    setCustomHR(record.heartRate);
    setCustomBPSystolic(record.bloodPressureSystolic);
    setCustomBPDiastolic(record.bloodPressureDiastolic);
    setCustomSpO2(record.spo2);
    setCustomTemp(record.bodyTemperature);
    setCustomRespiration(record.respirationRate);
    setCustomStress(record.stressLevel);
    setCustomHydration(record.hydrationMl);
    setCustomSteps(record.steps);
    setCustomCalories(record.calories);
  };

  // Keep a ref to the latest currentRecord to avoid state update loops inside functional updaters
  const currentRecordRef = React.useRef(currentRecord);
  useEffect(() => {
    currentRecordRef.current = currentRecord;
  }, [currentRecord]);

  // Background Live Simulation Generator
  useEffect(() => {
    if (!isLive) return;

    const interval = setInterval(() => {
      // Small random drifts to keep the telemetry looking completely organic
      const drift = (min: number, max: number) => Math.random() * (max - min) + min;
      const driftInt = (min: number, max: number) => Math.round(drift(min, max));

      const prev = currentRecordRef.current;
      let baseRecord = { ...prev };

      if (scenario === "nominal") {
        baseRecord.heartRate = Math.max(60, Math.min(90, prev.heartRate + driftInt(-2, 2)));
        baseRecord.bloodPressureSystolic = Math.max(115, Math.min(128, prev.bloodPressureSystolic + driftInt(-1, 1)));
        baseRecord.bloodPressureDiastolic = Math.max(75, Math.min(84, prev.bloodPressureDiastolic + driftInt(-1, 1)));
        baseRecord.spo2 = Math.max(97, Math.min(100, prev.spo2 + (Math.random() > 0.8 ? driftInt(-1, 1) : 0)));
        baseRecord.bodyTemperature = Math.max(36.3, Math.min(37.1, parseFloat((prev.bodyTemperature + drift(-0.05, 0.05)).toFixed(1))));
        baseRecord.respirationRate = Math.max(12, Math.min(18, prev.respirationRate + driftInt(-1, 1)));
        baseRecord.stressLevel = Math.max(10, Math.min(30, prev.stressLevel + driftInt(-2, 2)));
      } else if (scenario === "athletic") {
        baseRecord.heartRate = Math.max(120, Math.min(160, prev.heartRate + driftInt(-3, 3)));
        baseRecord.bloodPressureSystolic = Math.max(130, Math.min(148, prev.bloodPressureSystolic + driftInt(-2, 2)));
        baseRecord.bloodPressureDiastolic = Math.max(78, Math.min(88, prev.bloodPressureDiastolic + driftInt(-1, 1)));
        baseRecord.spo2 = Math.max(95, Math.min(99, prev.spo2 + driftInt(-1, 1)));
        baseRecord.bodyTemperature = Math.max(37.2, Math.min(38.0, parseFloat((prev.bodyTemperature + drift(-0.04, 0.04)).toFixed(1))));
        baseRecord.respirationRate = Math.max(20, Math.min(28, prev.respirationRate + driftInt(-1, 1)));
        baseRecord.stressLevel = Math.max(40, Math.min(65, prev.stressLevel + driftInt(-1, 1)));
      } else if (scenario === "hypoxia") {
        // Critical hypoxic warning scenario
        baseRecord.heartRate = Math.max(100, Math.min(118, prev.heartRate + driftInt(-2, 2)));
        baseRecord.bloodPressureSystolic = Math.max(135, Math.min(145, prev.bloodPressureSystolic + driftInt(-2, 2)));
        baseRecord.bloodPressureDiastolic = Math.max(88, Math.min(95, prev.bloodPressureDiastolic + driftInt(-1, 1)));
        baseRecord.spo2 = Math.max(86, Math.min(91, prev.spo2 + driftInt(-1, 1))); // Dropped low
        baseRecord.bodyTemperature = Math.max(36.1, Math.min(36.9, parseFloat((prev.bodyTemperature + drift(-0.04, 0.04)).toFixed(1))));
        baseRecord.respirationRate = Math.max(22, Math.min(27, prev.respirationRate + driftInt(-1, 1)));
        baseRecord.stressLevel = Math.max(75, Math.min(90, prev.stressLevel + driftInt(-1, 1)));
      } else if (scenario === "fever") {
        baseRecord.heartRate = Math.max(105, Math.min(125, prev.heartRate + driftInt(-2, 2)));
        baseRecord.bloodPressureSystolic = Math.max(122, Math.min(134, prev.bloodPressureSystolic + driftInt(-2, 2)));
        baseRecord.bloodPressureDiastolic = Math.max(76, Math.min(84, prev.bloodPressureDiastolic + driftInt(-1, 1)));
        baseRecord.spo2 = Math.max(93, Math.min(96, prev.spo2 + driftInt(-1, 1)));
        baseRecord.bodyTemperature = Math.max(38.8, Math.min(39.9, parseFloat((prev.bodyTemperature + drift(-0.04, 0.04)).toFixed(1)))); // High fever
        baseRecord.respirationRate = Math.max(18, Math.min(24, prev.respirationRate + driftInt(-1, 1)));
        baseRecord.stressLevel = Math.max(60, Math.min(85, prev.stressLevel + driftInt(-1, 1)));
      }

      // Standard increments
      baseRecord.steps = prev.steps + (scenario === "athletic" ? driftInt(15, 35) : driftInt(0, 3));
      baseRecord.calories = prev.calories + (scenario === "athletic" ? driftInt(2, 4) : driftInt(0, 1));
      baseRecord.hydrationMl = prev.hydrationMl; // stable unless added manually
      baseRecord.timestamp = new Date().toISOString();

      // Trigger state updates with physiological validation
      const validation = validateSensorData(baseRecord);
      setValidationReport({
        isValid: validation.isValid,
        errors: validation.errors,
        timestamp: new Date().toLocaleTimeString()
      });

      setCurrentRecord(validation.validatedRecord);
      syncSlidersWithRecord(validation.validatedRecord);
      onNewRecordGenerated(validation.validatedRecord);
    }, simulationFrequency * 1000);

    return () => clearInterval(interval);
  }, [isLive, simulationFrequency, scenario]);

  // Handle Preset Button Click
  const loadScenario = (preset: string) => {
    setScenario(preset);
    let selectedRecord: Partial<HealthRecord> = {};

    switch (preset) {
      case "nominal":
        selectedRecord = {
          heartRate: 72,
          bloodPressureSystolic: 118,
          bloodPressureDiastolic: 78,
          spo2: 98,
          bodyTemperature: 36.6,
          respirationRate: 14,
          stressLevel: 18,
          calories: 320,
          hydrationMl: 1200,
          steps: 4200,
          sleepHours: 7.5
        };
        break;
      case "athletic":
        selectedRecord = {
          heartRate: 135,
          bloodPressureSystolic: 136,
          bloodPressureDiastolic: 82,
          spo2: 97,
          bodyTemperature: 37.4,
          respirationRate: 24,
          stressLevel: 55,
          calories: 840,
          hydrationMl: 1800,
          steps: 11200,
          sleepHours: 8.0
        };
        break;
      case "hypoxia":
        selectedRecord = {
          heartRate: 104,
          bloodPressureSystolic: 142,
          bloodPressureDiastolic: 92,
          spo2: 89, // Critical hypoxia
          bodyTemperature: 36.5,
          respirationRate: 23,
          stressLevel: 82,
          calories: 140,
          hydrationMl: 600,
          steps: 1200,
          sleepHours: 4.5
        };
        break;
      case "fever":
        selectedRecord = {
          heartRate: 114,
          bloodPressureSystolic: 126,
          bloodPressureDiastolic: 80,
          spo2: 94,
          bodyTemperature: 39.2, // Fever
          respirationRate: 20,
          stressLevel: 72,
          calories: 90,
          hydrationMl: 800,
          steps: 500,
          sleepHours: 5.0
        };
        break;
    }

    const fullRecord: HealthRecord = {
      ...currentRecord,
      ...selectedRecord,
      timestamp: new Date().toISOString()
    };

    const validation = validateSensorData(fullRecord);
    setValidationReport({
      isValid: validation.isValid,
      errors: validation.errors,
      timestamp: new Date().toLocaleTimeString()
    });

    setCurrentRecord(validation.validatedRecord);
    syncSlidersWithRecord(validation.validatedRecord);
    onNewRecordGenerated(validation.validatedRecord);

    showNotification(`Loaded ${preset.toUpperCase()} biometric simulation preset.`);
  };

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  // Handle Manual Override Update
  const applyManualOverride = () => {
    const updatedRecord: HealthRecord = {
      ...currentRecord,
      heartRate: customHR,
      bloodPressureSystolic: customBPSystolic,
      bloodPressureDiastolic: customBPDiastolic,
      spo2: customSpO2,
      bodyTemperature: parseFloat(customTemp.toFixed(1)),
      respirationRate: customRespiration,
      stressLevel: customStress,
      hydrationMl: customHydration,
      steps: customSteps,
      calories: customCalories,
      timestamp: new Date().toISOString()
    };

    const validation = validateSensorData(updatedRecord);
    setValidationReport({
      isValid: validation.isValid,
      errors: validation.errors,
      timestamp: new Date().toLocaleTimeString()
    });

    setCurrentRecord(validation.validatedRecord);
    syncSlidersWithRecord(validation.validatedRecord);
    onNewRecordGenerated(validation.validatedRecord);
    
    if (validation.isValid) {
      showNotification("Manual slider parameters successfully injected into telemetry stream.");
    } else {
      showNotification("Slider overrides successfully injected with physiological clamping/adjustments.");
    }
  };

  // Export current simulated logs as CSV
  const handleCSVExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + ["Heart Rate,BP Systolic,BP Diastolic,SpO2,Temperature,Respiration,Stress,Hydration,Steps,Calories,Timestamp"]
      .concat(`${currentRecord.heartRate},${currentRecord.bloodPressureSystolic},${currentRecord.bloodPressureDiastolic},${currentRecord.spo2},${currentRecord.bodyTemperature},${currentRecord.respirationRate},${currentRecord.stressLevel},${currentRecord.hydrationMl},${currentRecord.steps},${currentRecord.calories},${currentRecord.timestamp}`)
      .join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `aegis_telemetry_snapshot_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Simulated CSV Upload
  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const lines = text.split("\n");
        if (lines.length > 1) {
          const values = lines[1].split(",");
          if (values.length >= 6) {
            const uploadedRecord: HealthRecord = {
              ...currentRecord,
              heartRate: parseInt(values[0]) || 70,
              bloodPressureSystolic: parseInt(values[1]) || 120,
              bloodPressureDiastolic: parseInt(values[2]) || 80,
              spo2: parseInt(values[3]) || 98,
              bodyTemperature: parseFloat(values[4]) || 36.6,
              respirationRate: parseInt(values[5]) || 14,
              timestamp: new Date().toISOString()
            };

            const validation = validateSensorData(uploadedRecord);
            setValidationReport({
              isValid: validation.isValid,
              errors: validation.errors,
              timestamp: new Date().toLocaleTimeString()
            });

            setCurrentRecord(validation.validatedRecord);
            syncSlidersWithRecord(validation.validatedRecord);
            onNewRecordGenerated(validation.validatedRecord);

            if (validation.isValid) {
              showNotification("Successfully imported and loaded CSV telemetry dataset.");
            } else {
              showNotification("CSV telemetry imported successfully with physiological safety filtering.");
            }
          } else {
            showNotification("Error: Invalid CSV formatting.");
          }
        }
      } catch (err) {
        showNotification("Failed to parse CSV file.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm relative overflow-hidden">
      
      {/* Simulation Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-100">
        <div className="flex items-center space-x-2.5">
          <Settings className="h-5 w-5 text-blue-600" />
          <div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight uppercase">IoT Biometric Telemetry Simulator</h3>
            <p className="text-[10px] text-slate-400 font-mono">Simulating wearable sensor active feedback</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Frequency selector */}
          <select 
            value={simulationFrequency} 
            onChange={(e) => setSimulationFrequency(Number(e.target.value))}
            className="bg-slate-50 border border-slate-200 rounded-lg text-[10px] font-mono text-slate-700 px-2 py-1 outline-none h-8 hover:bg-slate-100 transition-all cursor-pointer"
            title="Update interval"
          >
            <option value={2}>2s polling</option>
            <option value={4}>4s polling</option>
            <option value={8}>8s polling</option>
          </select>

          {/* Toggle Live */}
          <button
            onClick={() => setIsLive(!isLive)}
            className={`flex items-center space-x-1.5 h-8 px-3 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
              isLive 
                ? "bg-emerald-50 border-emerald-200 text-emerald-600 hover:bg-emerald-100" 
                : "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
            }`}
          >
            {isLive ? (
              <>
                <Play className="h-3 w-3 fill-emerald-600" />
                <span className="font-mono text-[10px] tracking-wider animate-pulse uppercase">LIVE STREAMING</span>
              </>
            ) : (
              <>
                <Pause className="h-3 w-3 fill-slate-400" />
                <span className="font-mono text-[10px] tracking-wider uppercase">PAUSED</span>
              </>
            )}
          </button>
        </div>
      </div>

      {notification && (
        <div className="mb-4 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-center text-[10px] font-mono font-semibold text-amber-700 animate-fade-in flex items-center justify-center space-x-2">
          <CheckCircle className="h-3 w-3 text-amber-600" />
          <span>{notification}</span>
        </div>
      )}

      {/* Clinical Validation Engine Panel */}
      <div className="mb-4 p-3 rounded-2xl border transition-all duration-300 bg-slate-50/50 border-slate-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {validationReport.isValid ? (
              <div className="p-1 rounded-lg bg-emerald-50 text-emerald-600">
                <ShieldCheck className="h-4 w-4" />
              </div>
            ) : (
              <div className="p-1 rounded-lg bg-rose-50 text-rose-600 animate-pulse">
                <ShieldAlert className="h-4 w-4" />
              </div>
            )}
            <div>
              <span className="text-[9px] font-mono font-extrabold uppercase tracking-widest text-slate-400 block">Biometric Gateway Guard</span>
              <span className="text-[10px] font-bold text-slate-700 uppercase">
                {validationReport.isValid ? "Vitals Guard: Secure telemetry" : "Vitals Guard: Input Sanitized"}
              </span>
            </div>
          </div>
          
          <span className={`text-[9px] font-mono font-extrabold px-2 py-0.5 rounded-full uppercase ${
            validationReport.isValid 
              ? "bg-emerald-100 text-emerald-800" 
              : "bg-rose-100 text-rose-800"
          }`}>
            {validationReport.isValid ? "Nominal State" : `${validationReport.errors.length} Clamp Event(s)`}
          </span>
        </div>

        {/* Display sanitization event logs */}
        {validationReport.errors.length > 0 && (
          <div className="mt-2 pt-2 border-t border-slate-200 space-y-1 bg-white/60 p-2.5 rounded-xl border border-slate-100 max-h-24 overflow-y-auto scrollbar-thin">
            <span className="text-[8px] font-mono font-bold uppercase tracking-wider text-rose-600 flex items-center gap-1 mb-1">
              <Info className="h-3 w-3" /> Sanitization Logs ({validationReport.timestamp}):
            </span>
            {validationReport.errors.map((err, idx) => (
              <div key={idx} className="text-[9px] font-mono text-slate-600 flex items-start gap-1">
                <span className="text-rose-500 font-bold">•</span>
                <span>{err}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Preset Scenarios */}
      <div className="mb-5">
        <label className="block text-[9px] font-mono uppercase tracking-widest text-slate-400 mb-2 font-bold">
          Load Scenario Telemetry Presets
        </label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <button
            onClick={() => loadScenario("nominal")}
            className={`h-9 rounded-xl border text-[10px] font-mono transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
              scenario === "nominal"
                ? "bg-emerald-50 border-emerald-200 text-emerald-700 font-bold shadow-sm"
                : "bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <CheckCircle className="h-3.5 w-3.5" />
            <span>Nominal Rest</span>
          </button>
          <button
            onClick={() => loadScenario("athletic")}
            className={`h-9 rounded-xl border text-[10px] font-mono transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
              scenario === "athletic"
                ? "bg-amber-50 border-amber-200 text-amber-700 font-bold shadow-sm"
                : "bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            <span>Athletic Effort</span>
          </button>
          <button
            onClick={() => loadScenario("hypoxia")}
            className={`h-9 rounded-xl border text-[10px] font-mono transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
              scenario === "hypoxia"
                ? "bg-rose-50 border-rose-200 text-rose-700 font-bold shadow-sm animate-pulse"
                : "bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900 hover:border-rose-300"
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Acute Hypoxia</span>
          </button>
          <button
            onClick={() => loadScenario("fever")}
            className={`h-9 rounded-xl border text-[10px] font-mono transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
              scenario === "fever"
                ? "bg-rose-50 border-rose-200 text-rose-700 font-bold shadow-sm animate-pulse"
                : "bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900 hover:border-rose-300"
            }`}
          >
            <Thermometer className="h-3.5 w-3.5" />
            <span>Hyperthermia</span>
          </button>
        </div>
      </div>

      {/* Manual Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        {/* Left Col Sliders */}
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-[10px] font-mono mb-1">
              <span className="text-slate-500 flex items-center space-x-1">
                <Heart className="h-3 w-3 text-rose-500" />
                <span>Heart Rate</span>
              </span>
              <span className={`font-semibold ${customHR > 100 || customHR < 55 ? "text-rose-600 font-bold" : "text-slate-700"}`}>{customHR} bpm</span>
            </div>
            <input 
              type="range" min="40" max="180" value={customHR} 
              onChange={(e) => setCustomHR(Number(e.target.value))}
              className="w-full accent-rose-500 h-1 bg-slate-200 rounded-lg outline-none cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-[10px] font-mono mb-1">
              <span className="text-slate-500 flex items-center space-x-1">
                <Droplet className="h-3 w-3 text-blue-500" />
                <span>Oxygen Saturation (SpO2)</span>
              </span>
              <span className={`font-semibold ${customSpO2 < 95 ? "text-rose-600 font-bold" : "text-slate-700"}`}>{customSpO2}%</span>
            </div>
            <input 
              type="range" min="80" max="100" value={customSpO2} 
              onChange={(e) => setCustomSpO2(Number(e.target.value))}
              className="w-full accent-blue-500 h-1 bg-slate-200 rounded-lg outline-none cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-[10px] font-mono mb-1">
              <span className="text-slate-500 flex items-center space-x-1">
                <Thermometer className="h-3 w-3 text-amber-500" />
                <span>Body Temperature</span>
              </span>
              <span className={`font-semibold ${customTemp > 38 || customTemp < 35.5 ? "text-rose-600 font-bold" : "text-slate-700"}`}>{customTemp.toFixed(1)}°C</span>
            </div>
            <input 
              type="range" min="34" max="42" step="0.1" value={customTemp} 
              onChange={(e) => setCustomTemp(Number(e.target.value))}
              className="w-full accent-amber-500 h-1 bg-slate-200 rounded-lg outline-none cursor-pointer"
            />
          </div>
        </div>

        {/* Right Col Sliders */}
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-[10px] font-mono mb-1">
              <span className="text-slate-500 flex items-center space-x-1">
                <Wind className="h-3 w-3 text-blue-400" />
                <span>Blood Pressure Systolic</span>
              </span>
              <span className={`font-semibold ${customBPSystolic > 140 ? "text-rose-600 font-bold" : "text-slate-700"}`}>{customBPSystolic} mmHg</span>
            </div>
            <input 
              type="range" min="80" max="180" value={customBPSystolic} 
              onChange={(e) => setCustomBPSystolic(Number(e.target.value))}
              className="w-full accent-blue-500 h-1 bg-slate-200 rounded-lg outline-none cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-[10px] font-mono mb-1">
              <span className="text-slate-500">Respiration Rate</span>
              <span className={`font-semibold ${customRespiration > 22 || customRespiration < 12 ? "text-rose-600 font-bold" : "text-slate-700"}`}>{customRespiration} breaths/m</span>
            </div>
            <input 
              type="range" min="8" max="30" value={customRespiration} 
              onChange={(e) => setCustomRespiration(Number(e.target.value))}
              className="w-full accent-slate-500 h-1 bg-slate-200 rounded-lg outline-none cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-[10px] font-mono mb-1">
              <span className="text-slate-500">Stress Index</span>
              <span className="font-semibold text-slate-700">{customStress}%</span>
            </div>
            <input 
              type="range" min="0" max="100" value={customStress} 
              onChange={(e) => setCustomStress(Number(e.target.value))}
              className="w-full accent-blue-600 h-1 bg-slate-200 rounded-lg outline-none cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex flex-col sm:flex-row gap-2 mt-4 pt-3 border-t border-slate-100">
        <button
          onClick={applyManualOverride}
          className="flex-1 h-9 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 font-semibold text-xs text-blue-700 transition-all flex items-center justify-center space-x-2 cursor-pointer"
        >
          <span>Inject Custom Biometrics Override</span>
        </button>

        <div className="flex items-center space-x-2">
          {/* Export */}
          <button
            onClick={handleCSVExport}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-900 transition-all cursor-pointer"
            title="Download CSV Template Log"
          >
            <Download className="h-4 w-4" />
          </button>

          {/* Import / Upload */}
          <label className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-900 transition-all cursor-pointer">
            <UploadCloud className="h-4 w-4" />
            <input 
              type="file" 
              accept=".csv" 
              onChange={handleCSVUpload} 
              className="hidden" 
            />
          </label>
        </div>
      </div>
    </div>
  );
};
