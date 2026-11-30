import { CreciendoApiError, mapStatusToErrorCode, parseApiError } from './api-errors';

describe('Versioned API Error Schemas', () => {
  test('maps HTTP status codes to ApiErrorCode', () => {
    expect(mapStatusToErrorCode(401)).toBe('UNAUTHORIZED');
    expect(mapStatusToErrorCode(403)).toBe('FORBIDDEN');
    expect(mapStatusToErrorCode(404)).toBe('NOT_FOUND');
    expect(mapStatusToErrorCode(409)).toBe('CHILD_SCOPE_MISMATCH');
    expect(mapStatusToErrorCode(422)).toBe('VALIDATION_FAILED');
    expect(mapStatusToErrorCode(429)).toBe('RATE_LIMITED');
    expect(mapStatusToErrorCode(500)).toBe('INTERNAL_SERVER_ERROR');
    expect(mapStatusToErrorCode(0)).toBe('NETWORK_ERROR');
  });

  test('parses structured JSON error payload with requestId', () => {
    const rawPayload = {
      version: '1.2',
      code: 'CHILD_SCOPE_MISMATCH',
      message: 'Child active context mismatch',
      requestId: 'req_xyz_123',
      details: [{ field: 'child_id', code: 'invalid', message: 'Child ID does not belong to active space' }],
    };

    const error = parseApiError(409, rawPayload);

    expect(error).toBeInstanceOf(CreciendoApiError);
    expect(error.code).toBe('CHILD_SCOPE_MISMATCH');
    expect(error.httpStatus).toBe(409);
    expect(error.requestId).toBe('req_xyz_123');
    expect(error.version).toBe('1.2');
    expect(error.details.length).toBe(1);
    expect(error.details[0].field).toBe('child_id');
  });

  test('handles unstructured or empty error body with fallbacks', () => {
    const error = parseApiError(500, null, 'req_fallback_999');

    expect(error.code).toBe('INTERNAL_SERVER_ERROR');
    expect(error.httpStatus).toBe(500);
    expect(error.requestId).toBe('req_fallback_999');
    expect(error.message).toContain('error inesperado');
  });
});
