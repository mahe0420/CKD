
export enum UserRole {
  PATIENT = 'PATIENT',
  DOCTOR = 'DOCTOR'
}

export interface ClinicalRecord {
  id: string;
  date: string;
  creatinine: number;
  urea: number;
  systolicBP: number;
  diastolicBP: number;
  glucose: number;
  rbcCount: number;
  albumin: number;
  uricAcid: number;
  eGFR: number;
  stage: string;
}

export interface Symptom {
  id: string;
  date: string;
  description: string;
  severity: 'Mild' | 'Moderate' | 'Severe';
  fatigue: boolean;
  swelling: boolean;
  nausea: boolean;
  appetiteLoss: boolean;
}

export type TimingSlot = 'Morning' | 'Afternoon' | 'Evening' | 'Night';

export interface Medication {
  id: string;
  medicineName: string;
  dosage: string;
  scheduledTimings: TimingSlot[]; // Multiple slots allowed
  takenSlots?: Record<string, TimingSlot[]>; // Mapping of date string to slots taken on that day
  durationDays?: number;
  frequencyPerDay?: number;
  startDate?: string;
  // Deprecated field but kept for backward compatibility during transitions if needed
  timing?: TimingSlot; 
}

export interface FluidLog {
  date: string;
  amountMl: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  age: number;
  gender: 'Male' | 'Female';
  contactNumber: string;
  weightKg?: number; 
  records: ClinicalRecord[];
  symptoms: Symptom[];
  medications: Medication[];
  fluidLogs: FluidLog[];
}

export interface Appointment {
  id: string;
  doctorId: string;
  doctorName: string;
  patientId: string;
  patientName: string;
  date: string;
  time: string;
  status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';
  notes?: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  hospital: string;
}
