import { DevelopmentObservation } from './development-contracts';
import { DevelopmentObservationDraft, validateObservationDraft } from './observation-flow';

export interface EditObservationResult {
  success: boolean;
  updatedObservation?: DevelopmentObservation;
  error?: string;
}

export interface DeleteObservationResult {
  success: boolean;
  deletedId?: string;
  error?: string;
}

export function updateObservation(
  existing: DevelopmentObservation,
  draft: Partial<DevelopmentObservationDraft>
): EditObservationResult {
  // Prevent editing clinician entries or system prompts
  if (existing.provenance !== 'GUARDIAN_OBSERVATION') {
    return {
      success: false,
      error: 'Únicamente las observaciones registradas por el guardián pueden ser editadas.',
    };
  }

  const mergedDraft: DevelopmentObservationDraft = {
    childId: existing.childId,
    careSpaceId: existing.careSpaceId,
    domain: draft.domain || existing.domain,
    title: draft.title !== undefined ? draft.title : existing.title,
    description: draft.description !== undefined ? draft.description : existing.description,
    observedAt: draft.observedAt || existing.observedAt,
    attachmentIds: draft.attachmentIds || existing.attachmentIds,
    milestoneCode: draft.milestoneCode || existing.milestoneCode,
  };

  const validation = validateObservationDraft(mergedDraft);
  if (!validation.isValid) {
    return {
      success: false,
      error: 'La edición contiene campos inválidos o incompletos.',
    };
  }

  const updatedObservation: DevelopmentObservation = {
    ...existing,
    domain: mergedDraft.domain!,
    title: mergedDraft.title!.trim(),
    description: mergedDraft.description!.trim(),
    observedAt: mergedDraft.observedAt!,
    attachmentIds: mergedDraft.attachmentIds,
    milestoneCode: mergedDraft.milestoneCode,
  };

  return {
    success: true,
    updatedObservation,
  };
}

export function deleteObservation(
  existing: DevelopmentObservation,
  confirmedByUser: boolean
): DeleteObservationResult {
  if (!confirmedByUser) {
    return {
      success: false,
      error: 'Se requiere confirmación explícita del guardián para eliminar una observación.',
    };
  }

  if (existing.provenance !== 'GUARDIAN_OBSERVATION') {
    return {
      success: false,
      error: 'Las notas o registros profesionales de consulta no pueden ser eliminados desde la app móvil.',
    };
  }

  return {
    success: true,
    deletedId: existing.id,
  };
}
