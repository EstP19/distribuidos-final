import {
  MedicationFrequencyType,
  MedicationPlan,
  MedicationProvenance,
  MedicationRoute,
  MedicationValidationCode,
} from './medication-contracts';

export type MedicationPlanFlowStep =
  | 'PROVENANCE'
  | 'MEDICINE'
  | 'DOSE_ROUTE'
  | 'FREQUENCY'
  | 'SCHEDULE'
  | 'REVIEW'
  | 'CONFIRMED';

export interface MedicationPlanDraft {
  childId?: string;
  careSpaceId?: string;
  provenance?: MedicationProvenance;
  medicineName?: string;
  activeIngredient?: string;
  concentration?: string;
  declaredQuantity?: number;
  quantityUnit?: string;
  route?: MedicationRoute;
  frequencyType?: MedicationFrequencyType;
  scheduleTimes?: string[];
  everyNHours?: number;
  startDate?: string;
  endDate?: string;
  timezone?: string;
  instructions?: string;
}

export function createInitialDraft(childId: string, careSpaceId: string): MedicationPlanDraft {
  return {
    childId,
    careSpaceId,
    timezone: 'America/Bogota',
    startDate: new Date().toISOString(),
  };
}

export function validatePlanDraft(draft: MedicationPlanDraft): {
  isValid: boolean;
  validationCode: MedicationValidationCode;
  missingFields: string[];
} {
  const missingFields: string[] = [];

  if (!draft.childId) missingFields.push('childId');
  if (!draft.careSpaceId) missingFields.push('careSpaceId');
  if (!draft.provenance) missingFields.push('provenance');
  if (!draft.medicineName?.trim()) missingFields.push('medicineName');
  if (!draft.declaredQuantity || draft.declaredQuantity <= 0) missingFields.push('declaredQuantity');
  if (!draft.quantityUnit?.trim()) missingFields.push('quantityUnit');
  if (!draft.route) missingFields.push('route');
  if (!draft.frequencyType) missingFields.push('frequencyType');
  if (!draft.startDate) missingFields.push('startDate');

  if (missingFields.length > 0) {
    return {
      isValid: false,
      validationCode: 'REQUIRES_PROFESSIONAL_REVIEW',
      missingFields,
    };
  }

  return {
    isValid: true,
    validationCode: 'VALID',
    missingFields: [],
  };
}

export function draftToMedicationPlan(
  draft: MedicationPlanDraft,
  planId: string
): MedicationPlan | null {
  const validation = validatePlanDraft(draft);
  if (!validation.isValid) return null;

  return {
    id: planId,
    childId: draft.childId!,
    careSpaceId: draft.careSpaceId!,
    medicineName: draft.medicineName!,
    activeIngredient: draft.activeIngredient,
    concentration: draft.concentration,
    declaredQuantity: draft.declaredQuantity!,
    quantityUnit: draft.quantityUnit!,
    route: draft.route!,
    frequencyType: draft.frequencyType!,
    scheduleTimes: draft.scheduleTimes,
    everyNHours: draft.everyNHours,
    startDate: draft.startDate!,
    endDate: draft.endDate,
    timezone: draft.timezone || 'America/Bogota',
    provenance: draft.provenance!,
    planState: 'ACTIVE',
    validationCode: validation.validationCode,
    instructions: draft.instructions,
    createdAt: new Date().toISOString(),
  };
}
