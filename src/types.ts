/**
 * AI Health Monitoring & Emergency Response System
 * Shared TypeScript definitions
 */

export type UserRole = "User" | "Guardian" | "Admin";

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  age?: number;
  gender?: string;
  weightKg?: number;
  heightCm?: number;
  linkedAccounts?: string[]; // Array of UIDs linked to this account
  inviteCode?: string; // QR / invitation code
  createdAt: string;
}

export interface HealthRecord {
  id?: string;
  uid: string;
  heartRate: number;
  bloodPressureSystolic: number;
  bloodPressureDiastolic: number;
  spo2: number;
  bodyTemperature: number;
  respirationRate: number;
  calories: number;
  sleepHours: number;
  stressLevel: number; // 0-100
  hydrationMl: number;
  steps: number;
  riskScore: number; // 0-100
  riskLevel: "Low" | "Moderate" | "High";
  timestamp: string;
}

export interface EmergencyContact {
  id: string;
  uid: string;
  name: string;
  relationship: string;
  phone: string;
  email: string;
  notifyOnEmergency: boolean;
}

export interface LinkedAccount {
  uid: string;
  displayName: string;
  email: string;
  role: UserRole;
}

export interface MedicineReminder {
  id: string;
  uid: string;
  medicineName: string;
  dosage: string;
  frequency: string;
  time: string; // HH:MM
  isTaken: boolean;
  lastTakenDate?: string; // YYYY-MM-DD
}

export interface AppNotification {
  id: string;
  uid: string;
  type: "emergency" | "warning" | "reminder" | "info";
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface AIPrediction {
  id?: string;
  uid: string;
  timestamp: string;
  healthScore: number; // 0-100
  overallRisk: "Low" | "Moderate" | "High";
  confidenceScore: number; // Percentage
  modelUsed: string; // "Random Forest" | "XGBoost" | "Gradient Boosting"
  metrics: {
    heartDiseaseRisk: number; // 0-100
    hypertensionRisk: number;
    fatigueRisk: number;
    dehydrationRisk: number;
    sleepDisorderRisk: number;
  };
  shapImpacts: {
    feature: string;
    impact: number; // negative (protective) or positive (risk multiplier)
    description: string;
  }[];
  aiExplanation: string;
  recommendations: string[];
}

export interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  timestamp: string;
}

export interface Appointment {
  id: string;
  uid: string;
  patientName: string;
  physicianId: string;
  physicianName: string;
  physicianSpecialty: string;
  physicianAvatar?: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "09:00 AM"
  reason: string;
  type: "video" | "in-person" | "chat";
  status: "scheduled" | "cancelled" | "completed";
  createdAt: string;
}
