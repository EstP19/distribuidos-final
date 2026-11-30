export type ApiErrorCode =
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CHILD_SCOPE_MISMATCH'
  | 'CONSENT_REQUIRED'
  | 'CARE_SPACE_REVOKED'
  | 'VALIDATION_FAILED'
  | 'RATE_LIMITED'
  | 'INTERNAL_SERVER_ERROR'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR';

export interface ApiErrorDetail {
  field?: string;
  code: string;
  message: string;
}

export interface ApiErrorPayload {
  version: string;
  code: ApiErrorCode;
  message: string;
  requestId: string;
  details?: ApiErrorDetail[];
}

export class CreciendoApiError extends Error {
  public readonly code: ApiErrorCode;
  public readonly httpStatus: number;
  public readonly requestId: string;
  public readonly details: ApiErrorDetail[];
  public readonly version: string;

  constructor(
    code: ApiErrorCode,
    message: string,
    httpStatus: number = 500,
    requestId: string = 'req_unknown',
    details: ApiErrorDetail[] = [],
    version: string = '1.0'
  ) {
    super(message);
    this.name = 'CreciendoApiError';
    this.code = code;
    this.httpStatus = httpStatus;
    this.requestId = requestId;
    this.details = details;
    this.version = version;
  }
}

export function parseApiError(
  status: number,
  rawBody: unknown,
  fallbackRequestId = 'req_fallback'
): CreciendoApiError {
  if (rawBody && typeof rawBody === 'object') {
    const body = rawBody as Record<string, any>;
    const code: ApiErrorCode = (body.code as ApiErrorCode) || mapStatusToErrorCode(status);
    const message = body.message || defaultErrorMessageForCode(code);
    const requestId = body.requestId || body.request_id || fallbackRequestId;
    const details = Array.isArray(body.details) ? body.details : [];
    const version = body.version || '1.0';

    return new CreciendoApiError(code, message, status, requestId, details, version);
  }

  const code = mapStatusToErrorCode(status);
  return new CreciendoApiError(code, defaultErrorMessageForCode(code), status, fallbackRequestId);
}

export function mapStatusToErrorCode(status: number): ApiErrorCode {
  switch (status) {
    case 401:
      return 'UNAUTHORIZED';
    case 403:
      return 'FORBIDDEN';
    case 404:
      return 'NOT_FOUND';
    case 409:
      return 'CHILD_SCOPE_MISMATCH';
    case 422:
      return 'VALIDATION_FAILED';
    case 429:
      return 'RATE_LIMITED';
    case 500:
    case 502:
    case 503:
    case 504:
      return 'INTERNAL_SERVER_ERROR';
    case 0:
      return 'NETWORK_ERROR';
    default:
      return 'UNKNOWN_ERROR';
  }
}

function defaultErrorMessageForCode(code: ApiErrorCode): string {
  switch (code) {
    case 'UNAUTHORIZED':
      return 'La sesión expiró. Por favor inicie sesión nuevamente.';
    case 'FORBIDDEN':
    case 'CARE_SPACE_REVOKED':
      return 'No tiene permisos para acceder a esta información.';
    case 'NOT_FOUND':
      return 'El recurso solicitado no existe o fue movido.';
    case 'CHILD_SCOPE_MISMATCH':
      return 'El contexto del niño activo no coincide con esta información.';
    case 'VALIDATION_FAILED':
      return 'La información provista contiene datos inválidos.';
    case 'RATE_LIMITED':
      return 'Demasiadas solicitudes. Por favor intente en unos minutos.';
    case 'NETWORK_ERROR':
      return 'Error de conexión. Verifique su acceso a internet.';
    case 'INTERNAL_SERVER_ERROR':
    case 'UNKNOWN_ERROR':
    default:
      return 'Ha ocurrido un error inesperado en el servidor.';
  }
}
