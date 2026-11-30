/**
 * Tipos canónicos del dominio de Creciendo Móvil.
 * Definidos en concordancia con CONTEXT.md y los módulos 01 al 15.
 */

export type Sex = 'male' | 'female';

export interface Guardian {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface CareSpace {
  id: string;
  name: string;
  ownerGuardianId: string;
  childrenCount: number;
}

export interface Child {
  id: string;
  careSpaceId: string;
  firstName: string;
  lastName: string;
  birthDate: string; // ISO 8601 YYYY-MM-DD
  sex: Sex;
  gestationalWeeks: number; // 40 semanas a término, < 37 semanas prematuro
  birthWeightGrams?: number;
  birthLengthCm?: number;
  headCircumferenceCm?: number;
  avatarColor?: string;
  avatarUrl?: string;
}

export type MeasurementType = 'weight' | 'length' | 'head_circumference';

export interface Measurement {
  id: string;
  childId: string;
  date: string;
  type: MeasurementType;
  value: number; // kg para peso, cm para longitud y perímetro cefálico
  percentile?: number; // Percentil según tablas OMS (0 a 100)
  zScore?: number;
  source: 'guardian' | 'pediatrician';
}

export type VaccineStatus = 'pending' | 'applied' | 'overdue';

export interface Vaccine {
  id: string;
  childId: string;
  name: string;
  doseDescription: string; // ej. "1ra Dosis", "Refuerzo"
  recommendedAgeLabel: string; // ej. "Al nacer", "2 meses", "4 meses"
  targetAgeMonths: number;
  dueDate: string;
  appliedDate?: string;
  status: VaccineStatus;
  notes?: string;
}

export type MedicationStatus = 'active' | 'completed' | 'suspended';

export interface Medication {
  id: string;
  childId: string;
  name: string;
  dosage: string; // ej. "2.5 ml" o "1 gota"
  frequencyHours: number; // ej. cada 8 horas
  startDate: string;
  endDate?: string;
  instructions: string;
  status: MedicationStatus;
  nextDoseTime?: string;
}

export interface ChatMessage {
  id: string;
  childId: string;
  sender: 'tutor' | 'agent' | 'system';
  content: string;
  timestamp: string;
  widget?: {
    type: 'vaccine_card' | 'growth_chart' | 'triage_advisory';
    payload: Record<string, any>;
  };
}

export interface ActiveChildContextState {
  activeChild: Child | null;
  children: Child[];
  isLoading: boolean;
  setActiveChildId: (childId: string) => void;
  refreshChildren: () => Promise<void>;
}
