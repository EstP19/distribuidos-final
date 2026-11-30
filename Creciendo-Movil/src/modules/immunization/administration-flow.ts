import { AdministrationSource, VaccineAdministrationSubmitRequest } from './immunization-contracts';

export type AdministrationFlowStep =
  | 'SELECT_VACCINE'
  | 'DETAILS_ENTRY'
  | 'REVIEW'
  | 'SUBMITTING'
  | 'COMPLETED';

export interface AdministrationFlowState {
  step: AdministrationFlowStep;
  childId: string;
  careSpaceId: string;
  vaccineCode?: string;
  doseNumber?: number;
  administeredAt?: string;
  source: AdministrationSource;
  lotNumber?: string;
  clinicLocation?: string;
  notes?: string;
  evidenceDraftId?: string;
  idempotencyKey?: string;
  errorMsg?: string;
}

export function createAdministrationFlow(childId: string, careSpaceId: string): AdministrationFlowState {
  return {
    step: 'SELECT_VACCINE',
    childId,
    careSpaceId,
    source: 'GUARDIAN_DECLARATION',
  };
}

export function selectVaccineAndDose(
  state: AdministrationFlowState,
  vaccineCode: string,
  doseNumber: number
): AdministrationFlowState {
  return {
    ...state,
    vaccineCode,
    doseNumber,
    step: 'DETAILS_ENTRY',
    errorMsg: undefined,
  };
}

export function enterAdministrationDetails(
  state: AdministrationFlowState,
  details: {
    administeredAt: string;
    source?: AdministrationSource;
    lotNumber?: string;
    clinicLocation?: string;
    notes?: string;
  }
): AdministrationFlowState {
  const adminDate = new Date(details.administeredAt);
  if (isNaN(adminDate.getTime())) {
    return { ...state, errorMsg: 'INVALID_DATE' };
  }

  if (adminDate.getTime() > Date.now()) {
    return { ...state, errorMsg: 'FUTURE_DATE_NOT_ALLOWED' };
  }

  return {
    ...state,
    administeredAt: details.administeredAt,
    source: details.source || state.source,
    lotNumber: details.lotNumber,
    clinicLocation: details.clinicLocation,
    notes: details.notes,
    step: 'REVIEW',
    errorMsg: undefined,
  };
}

export function attachAdministrationDraft(
  state: AdministrationFlowState,
  evidenceDraftId: string,
  idempotencyKey: string
): AdministrationFlowState {
  if (!evidenceDraftId || !/^[a-z][a-z0-9_]*:[a-f0-9]{64}$/.test(idempotencyKey)) {
    return { ...state, errorMsg: 'INVALID_DRAFT_OR_IDEMPOTENCY' };
  }
  return { ...state, evidenceDraftId, idempotencyKey, errorMsg: undefined };
}

export function buildSubmitPayload(state: AdministrationFlowState): VaccineAdministrationSubmitRequest | null {
  if (!state.vaccineCode || !state.doseNumber || !state.administeredAt || !state.evidenceDraftId) {
    return null;
  }

  return {
    childId: state.childId,
    careSpaceId: state.careSpaceId,
    vaccineCode: state.vaccineCode,
    doseNumber: state.doseNumber,
    administeredAt: state.administeredAt,
    source: state.source,
    lotNumber: state.lotNumber,
    clinicLocation: state.clinicLocation,
    notes: state.notes,
    evidenceDraftId: state.evidenceDraftId,
  };
}
