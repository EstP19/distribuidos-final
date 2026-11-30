import { DevelopmentDomain, DevelopmentObservation } from './development-contracts';

export type ObservationFlowStep = 'DOMAIN' | 'DETAILS' | 'MEDIA' | 'REVIEW' | 'CONFIRMED';

export interface DevelopmentObservationDraft {
  childId?: string;
  careSpaceId?: string;
  domain?: DevelopmentDomain;
  title?: string;
  description?: string;
  observedAt?: string;
  attachmentIds?: string[];
  milestoneCode?: string;
}

export interface ObservationFlowValidation {
  isValid: boolean;
  errors: Record<string, string>;
}

export function validateObservationDraft(draft: DevelopmentObservationDraft): ObservationFlowValidation {
  const errors: Record<string, string> = {};

  if (!draft.domain) {
    errors.domain = 'Debe seleccionar un área de desarrollo.';
  }

  if (!draft.title || draft.title.trim().length === 0) {
    errors.title = 'El título de la observación es obligatorio.';
  }

  if (!draft.description || draft.description.trim().length === 0) {
    errors.description = 'La descripción de la observación es obligatoria.';
  }

  if (!draft.observedAt) {
    errors.observedAt = 'La fecha de la observación es obligatoria.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function draftToObservation(
  draft: DevelopmentObservationDraft,
  generatedId: string
): DevelopmentObservation | null {
  const validation = validateObservationDraft(draft);
  if (!validation.isValid || !draft.childId || !draft.careSpaceId) {
    return null;
  }

  return {
    id: generatedId,
    childId: draft.childId,
    careSpaceId: draft.careSpaceId,
    domain: draft.domain!,
    title: draft.title!.trim(),
    description: draft.description!.trim(),
    observedAt: draft.observedAt!,
    provenance: 'GUARDIAN_OBSERVATION',
    attachmentIds: draft.attachmentIds,
    milestoneCode: draft.milestoneCode,
    createdAt: new Date().toISOString(),
  };
}
