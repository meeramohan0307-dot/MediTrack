/**
 * MediTrack Type Definitions
 */

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other' | '';
  bloodGroup: string;
  height: number; // in cm
  weight: number; // in kg
  medicalConditions: string[];
  allergies: string[];
  emergencyName: string;
  emergencyPhone: string;
  emergencyEmail: string;
  phoneNumber: string;
  email: string;
  profilePicture?: string;
  medicalHistory: string;
  familyHistory: string;
  currentMedications: string[];
}

export interface VitalRecord {
  id: string;
  userId: string;
  timestamp: string; // ISO string
  date: string; // YYYY-MM-DD for easy grouping
  
  // Blood Pressure
  bpSystolic?: number;
  bpDiastolic?: number;
  
  // Blood Sugar
  bloodSugarFasting?: number;
  bloodSugarPostMeal?: number;
  
  bodyTemperature?: number; // C or F
  heartRate?: number; // bpm
  spo2?: number; // percentage
  weight?: number; // kg
  bmi?: number;
  sleepHours?: number;
  waterIntake?: number; // ml
  mood?: 'excellent' | 'good' | 'normal' | 'bad' | 'critical' | '';
  exerciseMinutes?: number;
  notes?: string;
  
  isSynced?: boolean;
}

export interface Medicine {
  id: string;
  userId: string;
  name: string;
  dose: string; // e.g. "1 tablet", "5ml"
  
  // Timings
  morning: boolean;
  afternoon: boolean;
  night: boolean;
  customTime?: string; // HH:MM
  
  beforeFood: boolean;
  afterFood: boolean;
  
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  quantity: number; // total tablets left
  refillThreshold: number; // alert when quantity is <= this
  isAlarmEnabled: boolean;
  
  createdAt: string;
  isSynced?: boolean;
}

export interface MedicineLog {
  id: string;
  medicineId: string;
  medicineName: string;
  scheduledTime: string; // "morning" | "afternoon" | "night" | HH:MM
  date: string; // YYYY-MM-DD
  status: 'taken' | 'skipped' | 'missed';
  loggedAt?: string; // ISO timestamp
  isSynced?: boolean;
}

export interface SymptomRecord {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  name: string;
  severity: number; // 1-10
  bodyPart: string;
  duration: string; // e.g., "2 hours", "all day"
  painLevel: number; // 1-10
  description: string;
  mood: string;
  photoUrl?: string; // local or cloud URL
  isSynced?: boolean;
}

export interface DoctorVisit {
  id: string;
  userId: string;
  doctorName: string;
  hospital: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  reason: string;
  diagnosis?: string;
  notes?: string;
  followUpDate?: string; // YYYY-MM-DD
  remindMe: boolean;
  prescriptionUploaded?: boolean;
  isSynced?: boolean;
  status?: 'Scheduled' | 'Completed' | 'Cancelled' | 'Pending';
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  category: 'medicine' | 'visit' | 'refill' | 'vital' | 'general';
  timestamp: string; // ISO timestamp
  isRead: boolean;
}

export interface AppSettings {
  darkMode: boolean;
  language: 'en' | 'es' | 'fr';
  notificationsEnabled: boolean;
  lastSyncTime?: string;
}

export interface EmergencyLog {
  id: string;
  timestamp: string;
  gpsLocation: string;
  contactsNotified: string[];
  status: 'sent' | 'failed';
}
