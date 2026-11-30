import { createCommandEnvelope, generateIdempotencyKey, validateCommandEnvelopeScope } from './command-envelope';

describe('Idempotent Command Envelope Module', () => {
  test('generates unique idempotency keys with prefix', () => {
    const key1 = generateIdempotencyKey('growth');
    const key2 = generateIdempotencyKey('growth');

    expect(key1).toMatch(/^growth_[a-z0-9]+_[a-z0-9]+$/);
    expect(key1).not.toEqual(key2);
  });

  test('creates valid command envelope with child & guardian scope', () => {
    const payload = { weightKg: 12.5, heightCm: 85 };
    const envelope = createCommandEnvelope(
      'RECORD_ANTHROPOMETRY',
      'guardian-123',
      'space-456',
      'child-789',
      payload
    );

    expect(envelope.metadata.commandName).toBe('RECORD_ANTHROPOMETRY');
    expect(envelope.metadata.guardianId).toBe('guardian-123');
    expect(envelope.metadata.careSpaceId).toBe('space-456');
    expect(envelope.metadata.childId).toBe('child-789');
    expect(envelope.metadata.idempotencyKey).toBeDefined();
    expect(envelope.metadata.timestamp).toBeDefined();
    expect(envelope.payload).toEqual(payload);
  });

  test('validates envelope scope against active guardian & child context', () => {
    const envelope = createCommandEnvelope(
      'LOG_MEDICATION',
      'guardian-1',
      'space-1',
      'child-1',
      { dose: '5ml' }
    );

    expect(validateCommandEnvelopeScope(envelope, 'guardian-1', 'child-1')).toBe(true);
    expect(validateCommandEnvelopeScope(envelope, 'guardian-1', 'child-2')).toBe(false);
    expect(validateCommandEnvelopeScope(envelope, 'guardian-2', 'child-1')).toBe(false);
  });

  test('throws error when scope fields are missing', () => {
    expect(() =>
      createCommandEnvelope('INVALID_CMD', '', 'space-1', 'child-1', {})
    ).toThrow('Guardian, CareSpace, and Child scoping are required');
  });
});
