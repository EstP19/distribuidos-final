export interface CommandEnvelopeMetadata {
  commandId: string;
  commandName: string;
  idempotencyKey: string;
  guardianId: string;
  careSpaceId: string;
  childId: string;
  timestamp: string; // ISO 8601 UTC
  version: string;
}

export interface CommandEnvelope<TPayload = unknown> {
  metadata: CommandEnvelopeMetadata;
  payload: TPayload;
}

export function generateIdempotencyKey(prefix = 'cmd'): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 10);
  return `${prefix}_${timestamp}_${randomPart}`;
}

export function createCommandEnvelope<TPayload>(
  commandName: string,
  guardianId: string,
  careSpaceId: string,
  childId: string,
  payload: TPayload,
  idempotencyKeyOverride?: string,
  version = '1.0'
): CommandEnvelope<TPayload> {
  if (!guardianId || !careSpaceId || !childId) {
    throw new Error('[CommandEnvelope] Guardian, CareSpace, and Child scoping are required.');
  }

  const idempotencyKey = idempotencyKeyOverride || generateIdempotencyKey(commandName.toLowerCase());
  const commandId = generateIdempotencyKey('id');

  return {
    metadata: {
      commandId,
      commandName,
      idempotencyKey,
      guardianId,
      careSpaceId,
      childId,
      timestamp: new Date().toISOString(),
      version,
    },
    payload,
  };
}

export function validateCommandEnvelopeScope(
  envelope: CommandEnvelope,
  activeGuardianId: string,
  activeChildId: string
): boolean {
  if (!envelope || !envelope.metadata) return false;
  return (
    envelope.metadata.guardianId === activeGuardianId &&
    envelope.metadata.childId === activeChildId
  );
}
