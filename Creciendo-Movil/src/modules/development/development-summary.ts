import { DevelopmentObservation } from './development-contracts';

export interface ConsultationSummaryPayload {
  childId: string;
  careSpaceId: string;
  generatedAt: string;
  totalObservationsCount: number;
  domainCounts: Record<string, number>;
  observations: Array<{
    date: string;
    domain: string;
    title: string;
    description: string;
  }>;
  disclaimer: string;
}

export function generateConsultationSummaryPayload(
  childId: string,
  careSpaceId: string,
  observations: DevelopmentObservation[]
): ConsultationSummaryPayload {
  const domainCounts: Record<string, number> = {};

  const obsList = observations.map((obs) => {
    domainCounts[obs.domain] = (domainCounts[obs.domain] || 0) + 1;
    return {
      date: obs.observedAt.split('T')[0],
      domain: obs.domain,
      title: obs.title,
      description: obs.description,
    };
  });

  return {
    childId,
    careSpaceId,
    generatedAt: new Date().toISOString(),
    totalObservationsCount: observations.length,
    domainCounts,
    observations: obsList,
    disclaimer:
      'Resumen de Observaciones del Guardián generado voluntariamente para consulta pediátrica. Este documento contiene únicamente notas observacionales del guardián y no reemplaza la evaluación clínica o tamizaje EAD-3.',
  };
}
