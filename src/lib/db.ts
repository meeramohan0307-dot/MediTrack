import { 
  UserProfile, 
  VitalRecord, 
  Medicine, 
  MedicineLog, 
  SymptomRecord, 
  DoctorVisit, 
  AppNotification, 
  AppSettings,
  EmergencyLog 
} from '../types';

// Default User Profile
const DEFAULT_PROFILE: UserProfile = {
  id: 'usr_1',
  name: 'Sarah Jenkins',
  age: 42,
  gender: 'Female',
  bloodGroup: 'A-positive (A+)',
  height: 165,
  weight: 68,
  medicalConditions: ['Hypertension', 'Type 2 Diabetes'],
  allergies: ['Penicillin', 'Peanuts'],
  emergencyName: 'Mark Jenkins',
  emergencyPhone: '+1 (555) 765-4321',
  emergencyEmail: 'mark.jenkins@example.com',
  phoneNumber: '+1 (555) 123-4567',
  email: 'sarah.jenkins@example.com',
  medicalHistory: 'Diagnosed with Hypertension in 2021. Managed via Lisinopril. Diagnosed with Type 2 Diabetes in 2023. Restless sleep occasionally.',
  familyHistory: 'Maternal side: Diabetes. Paternal side: Cardiovascular disease (Myocardial Infarction at age 58).',
  currentMedications: ['Metformin 500mg (twice daily)', 'Lisinopril 10mg (once daily)']
};

// Seed Vital Records for the last 7 days to make charts look beautiful and full at startup!
const daysAgo = (days: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().split('T')[0];
};

const SEED_VITALS: VitalRecord[] = [
  {
    id: 'vit_1',
    userId: 'usr_1',
    timestamp: new Date(daysAgo(6) + 'T08:00:00Z').toISOString(),
    date: daysAgo(6),
    bpSystolic: 128,
    bpDiastolic: 84,
    bloodSugarFasting: 104,
    bloodSugarPostMeal: 135,
    bodyTemperature: 36.6,
    heartRate: 72,
    spo2: 98,
    weight: 68.5,
    bmi: 25.2,
    sleepHours: 7.2,
    waterIntake: 1800,
    mood: 'good',
    exerciseMinutes: 30,
    notes: 'Completed morning brisk walk. Felt steady.',
    isSynced: true
  },
  {
    id: 'vit_2',
    userId: 'usr_1',
    timestamp: new Date(daysAgo(5) + 'T08:30:00Z').toISOString(),
    date: daysAgo(5),
    bpSystolic: 122,
    bpDiastolic: 80,
    bloodSugarFasting: 98,
    bloodSugarPostMeal: 128,
    bodyTemperature: 36.5,
    heartRate: 68,
    spo2: 99,
    weight: 68.3,
    bmi: 25.1,
    sleepHours: 8.0,
    waterIntake: 2200,
    mood: 'excellent',
    exerciseMinutes: 45,
    notes: 'Great sleep. Blood pressure is in the optimal range.',
    isSynced: true
  },
  {
    id: 'vit_3',
    userId: 'usr_1',
    timestamp: new Date(daysAgo(4) + 'T08:15:00Z').toISOString(),
    date: daysAgo(4),
    bpSystolic: 135,
    bpDiastolic: 88,
    bloodSugarFasting: 112,
    bloodSugarPostMeal: 154,
    bodyTemperature: 36.8,
    heartRate: 76,
    spo2: 97,
    weight: 68.7,
    bmi: 25.2,
    sleepHours: 6.1,
    waterIntake: 1500,
    mood: 'normal',
    exerciseMinutes: 15,
    notes: 'Slightly high sugar after birthday cake yesterday. Need strict compliance today.',
    isSynced: true
  },
  {
    id: 'vit_4',
    userId: 'usr_1',
    timestamp: new Date(daysAgo(3) + 'T07:45:00Z').toISOString(),
    date: daysAgo(3),
    bpSystolic: 126,
    bpDiastolic: 82,
    bloodSugarFasting: 105,
    bloodSugarPostMeal: 138,
    bodyTemperature: 36.5,
    heartRate: 70,
    spo2: 98,
    weight: 68.4,
    bmi: 25.1,
    sleepHours: 7.0,
    waterIntake: 2000,
    mood: 'good',
    exerciseMinutes: 30,
    notes: 'Met metformin schedules carefully. Feeling balanced.',
    isSynced: true
  },
  {
    id: 'vit_5',
    userId: 'usr_1',
    timestamp: new Date(daysAgo(2) + 'T09:00:00Z').toISOString(),
    date: daysAgo(2),
    bpSystolic: 130,
    bpDiastolic: 85,
    bloodSugarFasting: 110,
    bloodSugarPostMeal: 142,
    bodyTemperature: 36.7,
    heartRate: 74,
    spo2: 98,
    weight: 68.5,
    bmi: 25.2,
    sleepHours: 6.5,
    waterIntake: 1900,
    mood: 'normal',
    exerciseMinutes: 20,
    notes: 'Work stress. Kept exercises short.',
    isSynced: true
  },
  {
    id: 'vit_6',
    userId: 'usr_1',
    timestamp: new Date(daysAgo(1) + 'T08:00:00Z').toISOString(),
    date: daysAgo(1),
    bpSystolic: 124,
    bpDiastolic: 81,
    bloodSugarFasting: 101,
    bloodSugarPostMeal: 132,
    bodyTemperature: 36.4,
    heartRate: 69,
    spo2: 99,
    weight: 68.1,
    bmi: 25.0,
    sleepHours: 7.8,
    waterIntake: 2300,
    mood: 'excellent',
    exerciseMinutes: 40,
    notes: 'Low carb dinner worked beautifully. BP is solid.',
    isSynced: true
  },
  {
    id: 'vit_7',
    userId: 'usr_1',
    timestamp: new Date().toISOString(),
    date: daysAgo(0),
    bpSystolic: 125,
    bpDiastolic: 82,
    bloodSugarFasting: 102,
    bloodSugarPostMeal: 130,
    bodyTemperature: 36.6,
    heartRate: 71,
    spo2: 98,
    weight: 68.0,
    bmi: 25.0,
    sleepHours: 7.5,
    waterIntake: 1200,
    mood: 'good',
    exerciseMinutes: 35,
    notes: 'Felt highly energetic. Drank plenty of water.',
    isSynced: false
  }
];

const SEED_MEDICINES: Medicine[] = [
  {
    id: 'med_1',
    userId: 'usr_1',
    name: 'Metformin Hydrochloride (Diaformin)',
    dose: '500 mg',
    morning: true,
    afternoon: false,
    night: true,
    beforeFood: false,
    afterFood: true,
    startDate: daysAgo(100),
    endDate: daysAgo(-200), // active
    quantity: 120,
    refillThreshold: 15,
    isAlarmEnabled: true,
    createdAt: new Date(daysAgo(100)).toISOString(),
    isSynced: true
  },
  {
    id: 'med_2',
    userId: 'usr_1',
    name: 'Lisinopril BP (Zestril)',
    dose: '10 mg',
    morning: true,
    afternoon: false,
    night: false,
    beforeFood: true,
    afterFood: false,
    startDate: daysAgo(100),
    endDate: daysAgo(-200), // active
    quantity: 8, // Near refill threshold to trigger notification naturally!
    refillThreshold: 10,
    isAlarmEnabled: true,
    createdAt: new Date(daysAgo(100)).toISOString(),
    isSynced: true
  }
];

const SEED_MED_LOGS: MedicineLog[] = [
  { id: 'log_1', medicineId: 'med_1', medicineName: 'Metformin Hydrochloride (Diaformin)', scheduledTime: 'morning', date: daysAgo(2), status: 'taken', loggedAt: daysAgo(2) + 'T08:15:00Z', isSynced: true },
  { id: 'log_2', medicineId: 'med_1', medicineName: 'Metformin Hydrochloride (Diaformin)', scheduledTime: 'night', date: daysAgo(2), status: 'taken', loggedAt: daysAgo(2) + 'T20:30:00Z', isSynced: true },
  { id: 'log_3', medicineId: 'med_2', medicineName: 'Lisinopril BP (Zestril)', scheduledTime: 'morning', date: daysAgo(2), status: 'taken', loggedAt: daysAgo(2) + 'T08:15:00Z', isSynced: true },
  
  { id: 'log_4', medicineId: 'med_1', medicineName: 'Metformin Hydrochloride (Diaformin)', scheduledTime: 'morning', date: daysAgo(1), status: 'taken', loggedAt: daysAgo(1) + 'T08:05:00Z', isSynced: true },
  { id: 'log_5', medicineId: 'med_1', medicineName: 'Metformin Hydrochloride (Diaformin)', scheduledTime: 'night', date: daysAgo(1), status: 'skipped', loggedAt: daysAgo(1) + 'T21:00:00Z', isSynced: true },
  { id: 'log_6', medicineId: 'med_2', medicineName: 'Lisinopril BP (Zestril)', scheduledTime: 'morning', date: daysAgo(1), status: 'taken', loggedAt: daysAgo(1) + 'T08:05:00Z', isSynced: true },
  
  // Today logs
  { id: 'log_7', medicineId: 'med_1', medicineName: 'Metformin Hydrochloride (Diaformin)', scheduledTime: 'morning', date: daysAgo(0), status: 'taken', loggedAt: new Date().toISOString(), isSynced: false },
  { id: 'log_8', medicineId: 'med_2', medicineName: 'Lisinopril BP (Zestril)', scheduledTime: 'morning', date: daysAgo(0), status: 'taken', loggedAt: new Date().toISOString(), isSynced: false }
];

const SEED_SYMPTOMS: SymptomRecord[] = [
  {
    id: 'sym_1',
    userId: 'usr_1',
    date: daysAgo(4),
    time: '18:30',
    name: 'Slight Dizziness',
    severity: 3,
    bodyPart: 'Head',
    duration: '20 minutes',
    painLevel: 2,
    description: 'Felt a bit dizzy in the evening. Tested blood pressure, which was slightly elevated (135/88). Sat down and drank warm water.',
    mood: 'normal',
    isSynced: true
  },
  {
    id: 'sym_2',
    userId: 'usr_1',
    date: daysAgo(1),
    time: '14:00',
    name: 'Mild Headache',
    severity: 4,
    bodyPart: 'Head',
    duration: '1 hour',
    painLevel: 4,
    description: 'Throbbing headache behind the eyes. Likely due to intense work staring at screens. Cleared after taking a break.',
    mood: 'bad',
    isSynced: true
  }
];

const SEED_DOCTOR_VISITS: DoctorVisit[] = [
  {
    id: 'doc_1',
    userId: 'usr_1',
    doctorName: 'Dr. Evelyn Carter (Endocrinologist)',
    hospital: 'Mercy General Hospital',
    date: daysAgo(12),
    time: '10:30',
    reason: 'Routine quarterly consult for Diabetes management',
    diagnosis: 'Good glycemic control maintained. Instructed to continue active walks and review Metformin dosages.',
    notes: 'Advised HbA1c check next month. Target BP is < 130/80.',
    remindMe: true,
    prescriptionUploaded: true,
    isSynced: true,
    status: 'Completed'
  },
  {
    id: 'doc_2',
    userId: 'usr_1',
    doctorName: 'Dr. Raymond Pierce (Cardiologist)',
    hospital: 'Heart & Vascular Center',
    date: daysAgo(-14), // Upcoming in 14 days!
    time: '09:00',
    reason: 'Hypertension overview and arterial flow review',
    notes: 'Please bring BP log for the last month.',
    remindMe: true,
    isSynced: false,
    status: 'Scheduled'
  },
  {
    id: 'doc_3',
    userId: 'usr_1',
    doctorName: 'Dr. Alice Vance (Ophthalmologist)',
    hospital: 'Vance Vision Clinic',
    date: daysAgo(3),
    time: '14:30',
    reason: 'Diabetic retinopathy screening screening',
    notes: 'Cancelled due to hospital scheduling conflict. Rescheduled to next month.',
    remindMe: false,
    isSynced: true,
    status: 'Cancelled'
  },
  {
    id: 'doc_4',
    userId: 'usr_1',
    doctorName: 'Dr. Robert Chen (Dentist)',
    hospital: 'Chen Dental Care',
    date: daysAgo(-3),
    time: '11:00',
    reason: 'Routine dental scaling and cleaning',
    notes: 'Awaiting lab validation or confirmation.',
    remindMe: true,
    isSynced: false,
    status: 'Pending'
  }
];

const SEED_NOTIFS: AppNotification[] = [
  {
    id: 'not_1',
    title: 'Low Med Supply Alert',
    body: 'Lisinopril BP supply is low (8 tablets remaining). Please request a refill soon!',
    category: 'refill',
    timestamp: new Date(daysAgo(1) + 'T09:00:00Z').toISOString(),
    isRead: false
  },
  {
    id: 'not_2',
    title: 'Upcoming Appointment',
    body: 'Visit Dr. Raymond Pierce (Cardiologist) in 14 days on ' + daysAgo(-14),
    category: 'visit',
    timestamp: new Date().toISOString(),
    isRead: false
  }
];

const DEFAULT_SETTINGS: AppSettings = {
  darkMode: false,
  language: 'en',
  notificationsEnabled: true
};

// Local storage helpers
const getLocal = <T>(key: string, defaultValue: T): T => {
  const data = localStorage.getItem(`meditrack_${key}`);
  return data ? JSON.parse(data) : defaultValue;
};

const setLocal = <T>(key: string, value: T): void => {
  localStorage.setItem(`meditrack_${key}`, JSON.stringify(value));
};

export const clearLocalStorage = (): void => {
  localStorage.clear();
};

export class DbManager {
  // Get User Profile
  static getUserProfile(): UserProfile {
    return getLocal<UserProfile>('profile', DEFAULT_PROFILE);
  }

  static saveUserProfile(profile: UserProfile): UserProfile {
    setLocal('profile', profile);
    // Queue sync
    this.markSyncStatus('profile_synced', false);
    return profile;
  }

  // Vitals
  static getVitals(): VitalRecord[] {
    return getLocal<VitalRecord[]>('vitals', SEED_VITALS);
  }

  static saveVitals(records: VitalRecord[]): void {
    setLocal('vitals', records);
  }

  static addVital(record: Omit<VitalRecord, 'id' | 'userId' | 'timestamp' | 'isSynced'>): VitalRecord {
    const vitals = this.getVitals();
    const newRecord: VitalRecord = {
      ...record,
      id: `vit_${Date.now()}`,
      userId: 'usr_1',
      timestamp: new Date().toISOString(),
      isSynced: false
    };
    
    // Auto calculate BMI if height/weight provided and not preset
    const profile = this.getUserProfile();
    const weight = record.weight || profile.weight;
    const height = profile.height;
    if (weight && height && !record.bmi) {
      newRecord.bmi = parseFloat((weight / ((height / 100) ** 2)).toFixed(1));
    }

    vitals.unshift(newRecord); // add to top
    this.saveVitals(vitals);
    this.addNotification('Vital Logged', `Logged BP: ${newRecord.bpSystolic || 'N/A'}/${newRecord.bpDiastolic || 'N/A'}, Sugar: ${newRecord.bloodSugarFasting || newRecord.bloodSugarPostMeal || 'N/A'}`, 'vital');
    return newRecord;
  }

  static deleteVital(id: string): void {
    const vitals = this.getVitals();
    const filtered = vitals.filter(v => v.id !== id);
    this.saveVitals(filtered);
  }

  // Medicines
  static getMedicines(): Medicine[] {
    return getLocal<Medicine[]>('medicines', SEED_MEDICINES);
  }

  static saveMedicines(meds: Medicine[]): void {
    setLocal('medicines', meds);
  }

  static addMedicine(med: Omit<Medicine, 'id' | 'userId' | 'createdAt' | 'isSynced'>): Medicine {
    const meds = this.getMedicines();
    const newMed: Medicine = {
      ...med,
      id: `med_${Date.now()}`,
      userId: 'usr_1',
      createdAt: new Date().toISOString(),
      isSynced: false
    };
    meds.push(newMed);
    this.saveMedicines(meds);
    this.addNotification('Medicine Added', `Schedule created for ${newMed.name}`, 'medicine');
    return newMed;
  }

  static updateMedicine(updated: Medicine): void {
    const meds = this.getMedicines();
    const idx = meds.findIndex(m => m.id === updated.id);
    if (idx !== -1) {
      meds[idx] = { ...updated, isSynced: false };
      this.saveMedicines(meds);
    }
  }

  static deleteMedicine(id: string): void {
    const meds = this.getMedicines();
    this.saveMedicines(meds.filter(m => m.id !== id));
  }

  // Medicine Logs
  static getMedicineLogs(): MedicineLog[] {
    return getLocal<MedicineLog[]>('med_logs', SEED_MED_LOGS);
  }

  static saveMedicineLogs(logs: MedicineLog[]): void {
    setLocal('med_logs', logs);
  }

  static logMedicineDose(logInfo: Omit<MedicineLog, 'id' | 'isSynced'>): MedicineLog {
    const logs = this.getMedicineLogs();
    const newLog: MedicineLog = {
      ...logInfo,
      id: `log_${Date.now()}`,
      loggedAt: new Date().toISOString(),
      isSynced: false
    };
    logs.unshift(newLog);
    this.saveMedicineLogs(logs);

    // If taken, decrement medicine quantity
    if (logInfo.status === 'taken') {
      const meds = this.getMedicines();
      const medIdx = meds.findIndex(m => m.id === logInfo.medicineId);
      if (medIdx !== -1) {
        const med = meds[medIdx];
        if (med.quantity > 0) {
          med.quantity -= 1;
          meds[medIdx] = { ...med, isSynced: false };
          this.saveMedicines(meds);

          // Check refill threshold
          if (med.quantity <= med.refillThreshold) {
            this.addNotification(
              'Low supply refill reminder',
              `Supply alert: Only ${med.quantity} tablets left for ${med.name}!`,
              'refill'
            );
          }
        }
      }
    }

    return newLog;
  }

  static undoMedicineLog(id: string): void {
    const logs = this.getMedicineLogs();
    const searchLog = logs.find(l => l.id === id);
    if (searchLog && searchLog.status === 'taken') {
      // Restore quantity
      const meds = this.getMedicines();
      const medIdx = meds.findIndex(m => m.id === searchLog.medicineId);
      if (medIdx !== -1) {
        meds[medIdx].quantity += 1;
        meds[medIdx].isSynced = false;
        this.saveMedicines(meds);
      }
    }
    const filtered = logs.filter(l => l.id !== id);
    this.saveMedicineLogs(filtered);
  }

  // Symptoms
  static getSymptoms(): SymptomRecord[] {
    return getLocal<SymptomRecord[]>('symptoms', SEED_SYMPTOMS);
  }

  static saveSymptoms(symptoms: SymptomRecord[]): void {
    setLocal('symptoms', symptoms);
  }

  static addSymptom(symptom: Omit<SymptomRecord, 'id' | 'userId' | 'isSynced'>): SymptomRecord {
    const symptoms = this.getSymptoms();
    const newSymptom: SymptomRecord = {
      ...symptom,
      id: `sym_${Date.now()}`,
      userId: 'usr_1',
      isSynced: false
    };
    symptoms.unshift(newSymptom);
    this.saveSymptoms(symptoms);
    this.addNotification('Symptom Logged', `Symptom recorded: ${newSymptom.name} (Severity: ${newSymptom.severity}/10)`, 'vital');
    return newSymptom;
  }

  static deleteSymptom(id: string): void {
    const symptoms = this.getSymptoms();
    this.saveSymptoms(symptoms.filter(s => s.id !== id));
  }

  // Doctor Visits
  static getDoctorVisits(): DoctorVisit[] {
    return getLocal<DoctorVisit[]>('doctor_visits', SEED_DOCTOR_VISITS);
  }

  static saveDoctorVisits(visits: DoctorVisit[]): void {
    setLocal('doctor_visits', visits);
  }

  static addDoctorVisit(visit: Omit<DoctorVisit, 'id' | 'userId' | 'isSynced'>): DoctorVisit {
    const visits = this.getDoctorVisits();
    const newVisit: DoctorVisit = {
      ...visit,
      id: `doc_${Date.now()}`,
      userId: 'usr_1',
      isSynced: false
    };
    visits.push(newVisit);
    // Sort chronologically
    visits.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    this.saveDoctorVisits(visits);
    this.addNotification('Doctor Visit Scheduled', `Appointment on ${newVisit.date} with ${newVisit.doctorName}`, 'visit');
    return newVisit;
  }

  static updateDoctorVisit(visit: DoctorVisit): void {
    const visits = this.getDoctorVisits();
    const idx = visits.findIndex(v => v.id === visit.id);
    if (idx !== -1) {
      visits[idx] = { ...visit, isSynced: false };
      this.saveDoctorVisits(visits);
    }
  }

  static deleteDoctorVisit(id: string): void {
    const visits = this.getDoctorVisits();
    this.saveDoctorVisits(visits.filter(v => v.id !== id));
  }

  // Notifications
  static getNotifications(): AppNotification[] {
    return getLocal<AppNotification[]>('notifications', SEED_NOTIFS);
  }

  static saveNotifications(notifs: AppNotification[]): void {
    setLocal('notifications', notifs);
  }

  static addNotification(title: string, body: string, category: AppNotification['category']): void {
    if (!getLocal<AppSettings>('settings', DEFAULT_SETTINGS).notificationsEnabled) {
      return;
    }
    const notifs = this.getNotifications();
    const newNotif: AppNotification = {
      id: `not_${Date.now()}`,
      title,
      body,
      category,
      timestamp: new Date().toISOString(),
      isRead: false
    };
    notifs.unshift(newNotif);
    this.saveNotifications(notifs);
  }

  static markNotificationRead(id: string): void {
    const notifs = this.getNotifications();
    const idx = notifs.findIndex(n => n.id === id);
    if (idx !== -1) {
      notifs[idx].isRead = true;
      this.saveNotifications(notifs);
    }
  }

  static markAllNotificationsRead(): void {
    const notifs = this.getNotifications();
    notifs.forEach(n => { n.isRead = true; });
    this.saveNotifications(notifs);
  }

  static clearAllNotifications(): void {
    this.saveNotifications([]);
  }

  // Emergency SOS Logging and Mock Trigger
  static getEmergencyLogs(): EmergencyLog[] {
    return getLocal<EmergencyLog[]>('emergency_logs', []);
  }

  static triggerEmergencySOS(location: string): EmergencyLog {
    const profile = this.getUserProfile();
    const contactName = profile.emergencyName || 'Mark Jenkins';
    const contactPhone = profile.emergencyPhone || '+1 (555) 765-4321';
    const contactEmail = profile.emergencyEmail || 'mark.jenkins@example.com';

    const logs = this.getEmergencyLogs();
    const newLog: EmergencyLog = {
      id: `sos_${Date.now()}`,
      timestamp: new Date().toISOString(),
      gpsLocation: location || '37.7749° N, 122.4194° W (San Francisco, CA)',
      contactsNotified: [
        `SMS sent to ${contactName} at ${contactPhone}`,
        `Email alert sent to ${contactEmail}`
      ],
      status: 'sent'
    };
    logs.unshift(newLog);
    setLocal('emergency_logs', logs);

    // Push notification immediately
    this.addNotification(
      'ALERT: SOS Triggered',
      `Emergency distress signals emitted, coordinates shared: ${newLog.gpsLocation}`,
      'general'
    );

    return newLog;
  }

  // Settings
  static getSettings(): AppSettings {
    return getLocal<AppSettings>('settings', DEFAULT_SETTINGS);
  }

  static saveSettings(settings: AppSettings): void {
    setLocal('settings', settings);
  }

  // Sync utilities
  private static markSyncStatus(key: string, isSynced: boolean): void {
    localStorage.setItem(`sync_${key}`, isSynced ? 'true' : 'false');
  }

  // Sync data with Express backend!
  static async syncDataWithServer(): Promise<{ success: boolean; syncedCount: number; message: string }> {
    const profile = this.getUserProfile();
    const vitals = this.getVitals();
    const medicines = this.getMedicines();
    const medLogs = this.getMedicineLogs();
    const symptoms = this.getSymptoms();
    const doctorVisits = this.getDoctorVisits();

    // Collect unsynced elements
    const unsyncedVitals = vitals.filter(v => !v.isSynced);
    const unsyncedMeds = medicines.filter(m => !m.isSynced);
    const unsyncedLogs = medLogs.filter(l => !l.isSynced);
    const unsyncedSymptoms = symptoms.filter(s => !s.isSynced);
    const unsyncedVisits = doctorVisits.filter(v => !v.isSynced);

    const syncPayload = {
      profile,
      vitals: unsyncedVitals,
      medicines: unsyncedMeds,
      medLogs: unsyncedLogs,
      symptoms: unsyncedSymptoms,
      doctorVisits: unsyncedVisits
    };

    const syncedCount = 
      unsyncedVitals.length + 
      unsyncedMeds.length + 
      unsyncedLogs.length + 
      unsyncedSymptoms.length + 
      unsyncedVisits.length;

    try {
      const response = await fetch('/api/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(syncPayload)
      });

      if (!response.ok) {
        throw new Error(`Cloud Server responded with status: ${response.status}`);
      }

      const result = await response.json();

      // If successful, let's mark all local elements as synced
      if (result.status === 'success') {
        const markSynced = <T extends { isSynced?: boolean }>(list: T[]): T[] => 
          list.map(item => ({ ...item, isSynced: true }));

        this.saveVitals(markSynced(vitals));
        this.saveMedicines(markSynced(medicines));
        this.saveMedicineLogs(markSynced(medLogs));
        this.saveSymptoms(markSynced(symptoms));
        this.saveDoctorVisits(markSynced(doctorVisits));

        const updatedSettings = this.getSettings();
        setLocal('settings', {
          ...updatedSettings,
          lastSyncTime: new Date().toISOString()
        });

        return {
          success: true,
          syncedCount,
          message: 'Data synchronized securely with Cloud Backup (MongoDB Emulator)!'
        };
      } else {
        throw new Error(result.message || 'Sync failed');
      }
    } catch (err: any) {
      console.warn('Sync server offline, data retained in local SQLite/IndexedDB environment:', err.message);
      return {
        success: false,
        syncedCount: 0,
        message: 'Primary Sync failed. Operating in Offline-First mode. Data saved locally.'
      };
    }
  }
}
