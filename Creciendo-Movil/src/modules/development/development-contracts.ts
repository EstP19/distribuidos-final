export type DevelopmentDomain =
  | 'GROSS_MOTOR'
  | 'FINE_MOTOR'
  | 'LANGUAGE_COMMUNICATION'
  | 'SOCIO_EMOTIONAL'
  | 'COGNITIVE';

export type DevelopmentObservationProvenance =
  | 'GUARDIAN_OBSERVATION'
  | 'CLINICIAN_ENTRY'
  | 'SYSTEM_PROMPT';

export interface DevelopmentObservation {
  id: string;
  childId: string;
  careSpaceId: string;
  domain: DevelopmentDomain;
  title: string;
  description: string;
  observedAt: string; // ISO date string
  provenance: DevelopmentObservationProvenance;
  attachmentIds?: string[];
  milestoneCode?: string;
  createdAt: string;
}

export interface MilestoneSuggestion {
  code: string;
  domain: DevelopmentDomain;
  minAgeMonths: number;
  maxAgeMonths: number;
  title: string;
  description: string;
  guidanceText: string;
  sourceVersion: string;
}

export function parseDevelopmentObservation(data: unknown): DevelopmentObservation | null {
  if (!data || typeof data !== 'object') return null;

  const obj = data as Record<string, unknown>;
  if (
    typeof obj.id !== 'string' ||
    typeof obj.childId !== 'string' ||
    typeof obj.careSpaceId !== 'string' ||
    typeof obj.domain !== 'string' ||
    typeof obj.title !== 'string' ||
    typeof obj.description !== 'string' ||
    typeof obj.observedAt !== 'string' ||
    typeof obj.provenance !== 'string'
  ) {
    return null;
  }

  const validDomains: DevelopmentDomain[] = [
    'GROSS_MOTOR',
    'FINE_MOTOR',
    'LANGUAGE_COMMUNICATION',
    'SOCIO_EMOTIONAL',
    'COGNITIVE',
  ];
  if (!validDomains.includes(obj.domain as DevelopmentDomain)) return null;

  const validProvenances: DevelopmentObservationProvenance[] = [
    'GUARDIAN_OBSERVATION',
    'CLINICIAN_ENTRY',
    'SYSTEM_PROMPT',
  ];
  if (!validProvenances.includes(obj.provenance as DevelopmentObservationProvenance)) return null;

  return {
    id: obj.id,
    childId: obj.childId,
    careSpaceId: obj.careSpaceId,
    domain: obj.domain as DevelopmentDomain,
    title: obj.title,
    description: obj.description,
    observedAt: obj.observedAt,
    provenance: obj.provenance as DevelopmentObservationProvenance,
    attachmentIds: Array.isArray(obj.attachmentIds) ? (obj.attachmentIds as string[]) : undefined,
    milestoneCode: typeof obj.milestoneCode === 'string' ? obj.milestoneCode : undefined,
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : new Date().toISOString(),
  };
}

export function parseMilestoneSuggestion(data: unknown): MilestoneSuggestion | null {
  if (!data || typeof data !== 'object') return null;

  const obj = data as Record<string, unknown>;
  if (
    typeof obj.code !== 'string' ||
    typeof obj.domain !== 'string' ||
    typeof obj.minAgeMonths !== 'number' ||
    typeof obj.maxAgeMonths !== 'number' ||
    typeof obj.title !== 'string' ||
    typeof obj.description !== 'string' ||
    typeof obj.guidanceText !== 'string' ||
    typeof obj.sourceVersion !== 'string'
  ) {
    return null;
  }

  const validDomains: DevelopmentDomain[] = [
    'GROSS_MOTOR',
    'FINE_MOTOR',
    'LANGUAGE_COMMUNICATION',
    'SOCIO_EMOTIONAL',
    'COGNITIVE',
  ];
  if (!validDomains.includes(obj.domain as DevelopmentDomain)) return null;

  return {
    code: obj.code,
    domain: obj.domain as DevelopmentDomain,
    minAgeMonths: obj.minAgeMonths,
    maxAgeMonths: obj.maxAgeMonths,
    title: obj.title,
    description: obj.description,
    guidanceText: obj.guidanceText,
    sourceVersion: obj.sourceVersion,
  };
}
