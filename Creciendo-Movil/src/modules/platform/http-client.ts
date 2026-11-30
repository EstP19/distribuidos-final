import { CreciendoApiError, parseApiError } from './api-errors';
import { getPublicConfig } from './public-config';

export interface HttpRequestOptions {
  headers?: Record<string, string>;
  token?: string;
  signal?: AbortSignal;
  timeoutMs?: number;
  idempotencyKey?: string;
}

export class CreciendoHttpClient {
  private baseUrl: string;
  private defaultTimeoutMs: number;

  constructor(baseUrlOverride?: string, defaultTimeoutMs = process.env.EXPO_PUBLIC_LOCAL_DEMO_TUNNEL === '1' ? 25_000 : 10_000) {
    const config = getPublicConfig();
    this.baseUrl = baseUrlOverride || config.agentTrujilloUrl;
    this.defaultTimeoutMs = defaultTimeoutMs;
  }

  public async get<T>(path: string, options: HttpRequestOptions = {}): Promise<T> {
    return this.request<T>('GET', path, undefined, options);
  }

  public async post<T>(path: string, body?: unknown, options: HttpRequestOptions = {}): Promise<T> {
    return this.request<T>('POST', path, body, options);
  }

  public async put<T>(path: string, body?: unknown, options: HttpRequestOptions = {}): Promise<T> {
    return this.request<T>('PUT', path, body, options);
  }

  public async delete<T>(path: string, options: HttpRequestOptions = {}): Promise<T> {
    return this.request<T>('DELETE', path, undefined, options);
  }

  private async request<T>(
    method: string,
    path: string,
    body?: unknown,
    options: HttpRequestOptions = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
    const timeoutMs = options.timeoutMs || this.defaultTimeoutMs;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    // Merge external signal with timeout controller if provided
    const abortFromCaller = () => controller.abort();
    if (options.signal?.aborted) controller.abort();
    else options.signal?.addEventListener('abort', abortFromCaller, { once: true });

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'ngrok-skip-browser-warning': 'true',
      ...options.headers,
    };

    if (options.token) {
      headers['Authorization'] = `Bearer ${options.token}`;
    }

    if (options.idempotencyKey) {
      headers['Idempotency-Key'] = options.idempotencyKey;
    }

    try {
      const fetchOptions: RequestInit = {
        method,
        credentials: process.env.EXPO_PUBLIC_LOCAL_DEMO_TUNNEL === '1' ? 'same-origin' : 'omit',
        headers,
        signal: controller.signal,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      };

      const response = await fetch(url, fetchOptions);
      let responseData: unknown;
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        responseData = await response.json();
      } else {
        responseData = await response.text();
      }

      if (!response.ok) {
        throw parseApiError(response.status, responseData);
      }

      return responseData as T;
    } catch (err: any) {
      if (err instanceof CreciendoApiError) {
        throw err;
      }

      if (err.name === 'AbortError') {
        throw new CreciendoApiError(
          'NETWORK_ERROR',
          'La solicitud expiró o fue cancelada.',
          0,
          'req_timeout'
        );
      }

      throw parseApiError(0, { message: err.message || 'Network error' });
    } finally {
      clearTimeout(timeoutId);
      options.signal?.removeEventListener('abort', abortFromCaller);
    }
  }
}
