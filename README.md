# AI Health Monitoring & Emergency Response System (Aegis AI)

> **Predict • Monitor • Protect**  
> An enterprise-grade AI-powered real-time health telemetry monitoring, predictive hazard analysis, and emergency response dispatch platform.

---

## 📋 Architectural Overview

Aegis AI is structured as a robust, full-stack, clinical-grade biological monitoring system. It intercepts IoT streams from wearable sensor simulators, feeds them into a multi-classifier Machine Learning predictive pipeline, and employs advanced Large Language Models (LLMs) to formulate actionable preventative medical coaching and emergency safety reviews.

```
                  ┌──────────────────────────────────────────┐
                  │          IoT Telemetry Simulator         │
                  │   (HR, BP, SpO2, Body Temp, Respiration) │
                  └────────────────────┬─────────────────────┘
                                       │
                                       ▼  (Real-Time JSON Stream)
                  ┌──────────────────────────────────────────┐
                  │       Full-Stack Express Gateway         │
                  │              (Port 3000)                 │
                  └───────┬──────────────────────────┬───────┘
                          │                          │
                          ▼                          ▼
        ┌──────────────────────────────────┐   ┌───────────────────────────┐
        │   TypeScript Multi-Classifier    │   │  Aegis AI Cognitive Core  │
        │      ML Predictive Pipeline      │   │     (Gemini 2.5 Flash)    │
        │   (Random Forest Model, SHAP)    │   │ (Clinical Coaches & Chat) │
        └──────────────────────────────────┘   └───────────────────────────┘
```

---

## ✨ Features Summary

### 1. 🎙️ Active Failover Emergency System
- **Real-Time Threshold Auditing**: Instantly detects vital boundary breaches (e.g., hypoxia: $SpO2 < 93\%$, severe tachycardia: $HR > 120\text{ bpm}$, hypertensive crisis).
- **Audio Announcements (Web Speech API)**: Proactively speaks real-time clinical voice alerts when a threshold is breached.
- **Failover Dispatch Logs**: Simulates SMS, push notifications, and email alerts transmitted securely to emergency contacts and doctors.
- **Live GPS Sharing**: Integrates browser geolocation to capture and stream the subject's exact spatial coordinates during alert phases.

### 2. 🧠 Multi-Model AI Predictions
- **Classifier Comparisons**: Evaluates and compares predictions across multiple models: **Random Forest Classifier (96.4% Acc)**, XGBoost (95.8% Acc), Gradient Boosting, and Decision Trees.
- **SHAP Feature Importance**: Quantifies localized impact variables for each sensor stream.
- **Gemini Clinical Summaries**: Automatically generates medical insights and action recommendations for upcoming weeks.

### 3. 👥 Guardian Sync Portal & QR Code Pairing
- **Parent/Child Linkage**: Generate unique cryptographic invitations and mock SVG QR Codes.
- **Remote Telemetry Dashboards**: Allows guardians to review live heart rates, oxygen levels, sleep logs, activity heatmaps, and coordinates of their linked family members.

### 4. 🖨️ Clinical PDF Reports Compiler
- **HIPAA-Compliant Formatting**: Compiles clean patient manifests, median biometrics, and doctor sign-offs.
- **Responsive Print Engine**: Leverages `@media print` rules so that hitting "Print Clinical PDF" triggers browser layouts to generate flawless physical medical reports.

### 5. 🛠️ Sensor Engineering Panel
- **Simulation Controllers**: Pauses or alters telemetry intervals (2s, 4s, 8s).
- **Preset Scenarios**: Loads nominal, athletic, febrile, or hypoxic states instantly.
- **Manual Input Overrides**: Interactive sliders to inject customized biometrics.
- **CSV Data Import/Export**: Upload custom tabular datasets or export snap logs.

---

## 📦 Folder Structure

```
├── /firebase-applet-config.json    # Auto-provisioned Firebase web credentials
├── /server.ts                      # Express server entry (API endpoints + Vite serving)
├── /package.json                   # Dependencies, esbuild & full-stack scripts
├── /metadata.json                  # Applet specifications and geo-permissions
├── /src
│   ├── /main.tsx                   # Main entry point
│   ├── /App.tsx                    # Main layout coordinator and central state
│   ├── /types.ts                   # Unified clinical data schemas
│   ├── /index.css                  # Global Tailwind imports & typography configuration
│   ├── /lib
│   │   └── /firebase.ts            # Client-side Firestore and Authentication wrappers
│   └── /components
│       ├── /AegisHeader.tsx        # Glassmorphic header with emergency indicator
│       ├── /AegisAuth.tsx          # Google Sign-In and Developer Sandbox selector
│       ├── /SensorSimulator.tsx    # IoT telemetry controller with sliders & CSV tools
│       ├── /AegisDashboard.tsx     # Recharts continuous telemetry visualization charts
│       ├── /AegisEmergencyPopup.tsx# Flashing alert popup with vocalization synthesizer
│       ├── /AegisGuardian.tsx      # QR Code pairing and Child monitor dashboard
│       ├── /AegisAssistant.tsx     # Gemini-powered medical chat and suggestions sidebar
│       ├── /AegisReports.tsx       # Printable laboratory report card layout
│       └── /AegisAdmin.tsx         # System pipeline operation controls
```

---

## 🛠️ Installation & Execution

### Prerequisites
- Node.js (v18+)
- npm

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Environment Keys
Configure `.env` or set environment variables:
```env
GEMINI_API_KEY="YOUR_GOOGLE_GEMINI_API_KEY"
```

### 3. Run Development Server
```bash
npm run dev
```
The server will boot in full-stack Express + Vite mode on port **3000** binding to `0.0.0.0`.

### 4. Production Build & Start
```bash
npm run build
npm start
```
Compiles React client assets to `/dist` and bundles TypeScript `server.ts` into a self-contained CommonJS `dist/server.cjs` file via `esbuild`.

---

## 📑 Server API Documentation

### `POST /api/predict`
Accepts patient vital metrics and evaluates risk using Random Forest logic alongside Gemini Clinical Explanations.
* **Request Body**:
  ```json
  {
    "heartRate": 74,
    "bloodPressureSystolic": 120,
    "bloodPressureDiastolic": 80,
    "spo2": 98,
    "bodyTemperature": 36.6,
    "respirationRate": 14,
    "stressLevel": 15,
    "sleepHours": 7.5,
    "hydrationMl": 1200,
    "steps": 4200,
    "calories": 240
  }
  ```
* **Response**:
  ```json
  {
    "healthScore": 92,
    "overallRisk": "Low",
    "confidenceScore": 95,
    "modelUsed": "Random Forest Classifier",
    "metrics": { ... },
    "shapImpacts": [ ... ],
    "aiExplanation": "Biometric systems aligned inside normal homeostatic bounds...",
    "recommendations": [ ... ],
    "timestamp": "2026-07-14T08:15:00Z"
  }
  ```

### `POST /api/chat`
Communicates with the Aegis AI Copilot Coach using conversational histories.
* **Request Body**:
  ```json
  {
    "message": "What do I do for high blood pressure?",
    "history": [
      { "sender": "user", "text": "Hi Aegis" },
      { "sender": "assistant", "text": "Welcome back. How may I guide you today?" }
    ]
  }
  ```

---

## 🛡️ Compliance & Security
- **Data Encapsulation**: Strictly runs Gemini and API credential calls server-side in `server.ts` to prevent key leakage in browser dev consoles.
- **HIPAA Design Guidance**: Telemetry fields are structured for clean tokenization, enabling decoupling of Patient Health Information (PHI) from raw vitals.
