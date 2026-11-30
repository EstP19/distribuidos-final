import {
  GrowthMeasurementType,
  MeasurementMethod,
  MeasurementUnit,
} from './growth-contracts';

export type MeasurementFlowStep =
  | 'TYPE_SELECTION'
  | 'VALUE_INPUT'
  | 'CONTEXT_INPUT'
  | 'REVIEW'
  | 'SUBMITTING'
  | 'EXTREME_CONFIRMATION'
  | 'COMPLETED';

export interface MeasurementDraft {
  childId: string;
  careSpaceId: string;
  measurementType?: GrowthMeasurementType;
  value?: string;
  unit?: MeasurementUnit;
  measuredAt?: string; // ISO string
  method?: MeasurementMethod;
  source: 'GUARDIAN_OBSERVATION' | 'CLINICIAN_ENTRY' | 'DEVICE_SYNC';
  notes?: string;
  isConfirmedExtreme?: boolean;
}

export interface MeasurementFlowState {
  currentStep: MeasurementFlowStep;
  draft: MeasurementDraft;
  error?: string;
  isValid: boolean;
}

export function createMeasurementFlow(childId: string, careSpaceId: string): MeasurementFlowState {
  return {
    currentStep: 'TYPE_SELECTION',
    draft: {
      childId,
      careSpaceId,
      source: 'GUARDIAN_OBSERVATION',
      measuredAt: new Date().toISOString(),
    },
    isValid: false,
  };
}

export function selectMeasurementType(
  state: MeasurementFlowState,
  type: GrowthMeasurementType
): MeasurementFlowState {
  const defaultUnit: MeasurementUnit = type === 'WEIGHT' ? 'kg' : 'cm';
  const updatedDraft: MeasurementDraft = {
    ...state.draft,
    measurementType: type,
    unit: defaultUnit,
  };

  return {
    ...state,
    draft: updatedDraft,
    currentStep: 'VALUE_INPUT',
    isValid: false,
    error: undefined,
  };
}

export function setMeasurementValue(
  state: MeasurementFlowState,
  value: string | number,
  unit?: MeasurementUnit
): MeasurementFlowState {
  const decimalLexeme = typeof value === 'number' ? String(value) : value.trim();
  if (!isPositiveDecimal(decimalLexeme)) {
    return {
      ...state,
      error: 'El valor de la medición debe ser un número mayor a cero.',
      isValid: false,
    };
  }

  const updatedDraft: MeasurementDraft = {
    ...state.draft,
    value: decimalLexeme,
    unit: unit || state.draft.unit || (state.draft.measurementType === 'WEIGHT' ? 'kg' : 'cm'),
  };

  return {
    ...state,
    draft: updatedDraft,
    currentStep: 'CONTEXT_INPUT',
    isValid: true,
    error: undefined,
  };
}

export function setMeasurementContext(
  state: MeasurementFlowState,
  context: { measuredAt?: string; method?: MeasurementMethod; notes?: string }
): MeasurementFlowState {
  const updatedDraft: MeasurementDraft = {
    ...state.draft,
    measuredAt: context.measuredAt || state.draft.measuredAt || new Date().toISOString(),
    method: context.method,
    notes: context.notes,
  };

  return {
    ...state,
    draft: updatedDraft,
    currentStep: 'REVIEW',
    isValid: true,
    error: undefined,
  };
}

export function confirmExtremeValue(state: MeasurementFlowState): MeasurementFlowState {
  return {
    ...state,
    draft: {
      ...state.draft,
      isConfirmedExtreme: true,
    },
    currentStep: 'REVIEW',
    error: undefined,
  };
}

export function goToStep(state: MeasurementFlowState, step: MeasurementFlowStep): MeasurementFlowState {
  return {
    ...state,
    currentStep: step,
    error: undefined,
  };
}

export function validateDraftForSubmission(draft: MeasurementDraft): boolean {
  if (!draft.childId || !draft.careSpaceId) return false;
  if (!draft.measurementType) return false;
  if (!draft.value || !isPositiveDecimal(draft.value)) return false;
  if (!draft.unit) return false;
  if (!draft.measuredAt) return false;
  return true;
}

function isPositiveDecimal(value: string): boolean {
  if (!/^(?:0|[1-9][0-9]*)(?:\.[0-9]+)?$/.test(value)) return false;
  return Number(value) > 0 && Number.isFinite(Number(value));
}
