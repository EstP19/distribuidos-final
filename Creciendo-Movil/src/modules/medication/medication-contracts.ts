export type MedicationProvenance =
  | 'PRESCRIPTION_TRANSCRIPTION'
  | 'GUARDIAN_OBSERVATION'
  | 'CLINICIAN_ENTRY';

export type MedicationRoute =
  | 'ORAL'
  | 'TOPICAL'
  | 'OPHTHALMIC'
  | 'OTIC'
  | 'NASAL'
  | 'INHALATION'
  | 'RECTAL'
  | 'OTHER';

export type MedicationFrequencyType =
  | 'EVERY_N_HOURS'
  | 'SPECIFIC_TIMES_DAILY'
  | 'AS_NEEDED';

export type MedicationPlanState = 'ACTIVE' | 'SUSPENDED' | 'COMPLETED' | 'CANCELLED';

export type MedicationIntakeStatus = 'TAKEN' | 'OMITTED' | 'POSTPONED' | 'PENDING';

export type MedicationValidationCode =
  | 'VALID'
  | 'WEIGHT_OUTDATED'
  | 'REQUIRES_PROFESSIONAL_REVIEW'
  | 'EXCEEDS_LIMIT';

export interface MedicationPlan {
  id: string;
  childId: string;
  careSpaceId: string;
  medicineName: string;
  activeIngredient?: string;
  concentration?: string;
  declaredQuantity: number;
  quantityUnit: string; // e.g. 'ml', 'gotas', 'tableta'
  route: MedicationRoute;
  frequencyType: MedicationFrequencyType;
  scheduleTimes?: string[]; // e.g. ["08:00", "20:00"]
  everyNHours?: number; // e.g. 8
  startDate: string; // ISO date string
  endDate?: string;
  timezone: string;
  provenance: MedicationProvenance;
  planState: MedicationPlanState;
  validationCode: MedicationValidationCode;
  instructions?: string;
  createdAt: string;
}

export interface MedicationIntakeRecord {
  id: string;
  planId: string;
  childId: string;
  scheduledAt: string; // ISO timestamp
  actualIntakeAt?: string;
  status: MedicationIntakeStatus;
  notes?: string;
}

export function parseMedicationPlan(data: unknown): MedicationPlan | null {
  if (!data || typeof data !== 'object') return null;

  const obj = data as Record<string, unknown>;
  if (
    typeof obj.id !== 'string' ||
    typeof obj.childId !== 'string' ||
    typeof obj.careSpaceId !== 'string' ||
    typeof obj.medicineName !== 'string' ||
    typeof obj.declaredQuantity !== 'number' ||
    typeof obj.quantityUnit !== 'string' ||
    typeof obj.route !== 'string' ||
    typeof obj.frequencyType !== 'string' ||
    typeof obj.startDate !== 'string' ||
    typeof obj.timezone !== 'string' ||
    typeof obj.provenance !== 'string' ||
    typeof obj.planState !== 'string' ||
    typeof obj.validationCode !== 'string'
  ) {
    return null;
  }

  const validRoutes: MedicationRoute[] = [
    'ORAL',
    'TOPICAL',
    'OPHTHALMIC',
    'OTIC',
    'NASAL',
    'INHALATION',
    'RECTAL',
    'OTHER',
  ];
  if (!validRoutes.includes(obj.route as MedicationRoute)) return null;

  const validFrequencies: MedicationFrequencyType[] = [
    'EVERY_N_HOURS',
    'SPECIFIC_TIMES_DAILY',
    'AS_NEEDED',
  ];
  if (!validFrequencies.includes(obj.frequencyType as MedicationFrequencyType)) return null;

  const validStates: MedicationPlanState[] = ['ACTIVE', 'SUSPENDED', 'COMPLETED', 'CANCELLED'];
  if (!validStates.includes(obj.planState as MedicationPlanState)) return null;

  const validValidations: MedicationValidationCode[] = [
    'VALID',
    'WEIGHT_OUTDATED',
    'REQUIRES_PROFESSIONAL_REVIEW',
    'EXCEEDS_LIMIT',
  ];
  if (!validValidations.includes(obj.validationCode as MedicationValidationCode)) return null;

  return {
    id: obj.id,
    childId: obj.childId,
    careSpaceId: obj.careSpaceId,
    medicineName: obj.medicineName,
    activeIngredient: typeof obj.activeIngredient === 'string' ? obj.activeIngredient : undefined,
    concentration: typeof obj.concentration === 'string' ? obj.concentration : undefined,
    declaredQuantity: obj.declaredQuantity,
    quantityUnit: obj.quantityUnit,
    route: obj.route as MedicationRoute,
    frequencyType: obj.frequencyType as MedicationFrequencyType,
    scheduleTimes: Array.isArray(obj.scheduleTimes) ? (obj.scheduleTimes as string[]) : undefined,
    everyNHours: typeof obj.everyNHours === 'number' ? obj.everyNHours : undefined,
    startDate: obj.startDate,
    endDate: typeof obj.endDate === 'string' ? obj.endDate : undefined,
    timezone: obj.timezone,
    provenance: obj.provenance as MedicationProvenance,
    planState: obj.planState as MedicationPlanState,
    validationCode: obj.validationCode as MedicationValidationCode,
    instructions: typeof obj.instructions === 'string' ? obj.instructions : undefined,
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : new Date().toISOString(),
  };
}

export function parseMedicationIntakeRecord(data: unknown): MedicationIntakeRecord | null {
  if (!data || typeof data !== 'object') return null;

  const obj = data as Record<string, unknown>;
  if (
    typeof obj.id !== 'string' ||
    typeof obj.planId !== 'string' ||
    typeof obj.childId !== 'string' ||
    typeof obj.scheduledAt !== 'string' ||
    typeof obj.status !== 'string'
  ) {
    return null;
  }

  const validStatuses: MedicationIntakeStatus[] = ['TAKEN', 'OMITTED', 'POSTPONED', 'PENDING'];
  if (!validStatuses.includes(obj.status as MedicationIntakeStatus)) return null;

  return {
    id: obj.id,
    planId: obj.planId,
    childId: obj.childId,
    scheduledAt: obj.scheduledAt,
    actualIntakeAt: typeof obj.actualIntakeAt === 'string' ? obj.actualIntakeAt : undefined,
    status: obj.status as MedicationIntakeStatus,
    notes: typeof obj.notes === 'string' ? obj.notes : undefined,
  };
}
