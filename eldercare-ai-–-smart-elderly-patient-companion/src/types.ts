export type ScreenId = 'home' | 'medicines' | 'health' | 'family';

export type MedicineStatus = 'pending' | 'taken' | 'missed';
export type DayPeriod = 'morning' | 'afternoon' | 'night';

export interface Medicine {
  id: string;
  name: string;
  dosage: string;
  time: string; // HH:MM 24h format e.g. "08:00"
  period: DayPeriod;
  withFood: 'before' | 'after';
  status: MedicineStatus;
  lastUpdatedAt?: string;
  notes?: string;
}

export interface VitalRecord {
  id: string;
  recordedAt: string; // ISO string
  systolic?: number;
  diastolic?: number;
  sugarLevel?: number;
  sugarTiming?: 'fasting' | 'after_meal';
  temperature?: number; // Fahrenheit
  pulse?: number;
  note?: string;
}

export interface FamilyUpdate {
  id: string;
  timestamp: string;
  type: 'medicine_taken' | 'medicine_missed' | 'vital_logged' | 'checkin' | 'sos';
  titleTa: string;
  titleEn: string;
  detailTa: string;
  detailEn: string;
  urgent?: boolean;
}

export interface PatientProfile {
  nameTa: string;
  nameEn: string;
  age: number;
  caregiverNameTa: string;
  caregiverNameEn: string;
  caregiverRelationTa: string;
  caregiverPhone: string;
  doctorNameTa: string;
}

export interface ElderCareData {
  profile: PatientProfile;
  medicines: Medicine[];
  vitals: VitalRecord[];
  familyUpdates: FamilyUpdate[];
}

export interface HealthExplanationResponse {
  statusLevel: 'normal' | 'attention' | 'urgent';
  headlineTa: string;
  explanationTa: string;
  adviceTa: string;
  summaryEn: string;
}

export type VoiceIntent =
  | 'navigate_medicines'
  | 'navigate_vitals'
  | 'navigate_family'
  | 'navigate_home'
  | 'mark_medicine_taken'
  | 'mark_medicine_missed'
  | 'read_schedule'
  | 'explain_vitals'
  | 'send_family_alert'
  | 'general_help';

export interface VoiceCommandResult {
  intent: VoiceIntent;
  medicineQuery?: string;
  spokenReplyTa: string;
  spokenReplyEn: string;
}
