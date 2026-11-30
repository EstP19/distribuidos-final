import { CreciendoApiError } from '../platform/api-errors';
import { CreciendoHttpClient, type HttpRequestOptions } from '../platform/http-client';
import { getSupabaseClient } from '../platform/supabase-client';

const DIRECTORY_PATH = '/creciendo/v1/children';
const DIRECTORY_VERSION = 'creciendo.directory.v1';
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/u;
const CONTROL_PATTERN = /[\u0000-\u001f\u007f\p{Cf}\p{Cs}]/u;

export interface ChildDirectoryItem { childId: string; childFirstName: string; birthDate: string; careSpaceId: string; careSpaceName: string; countryOfCare: 'CO' | 'US'; timeZone: string }
export type ChildDirectoryResult = Readonly<{ status: 'success'; children: readonly ChildDirectoryItem[] } | { status: 'error'; code: 'UNAUTHORIZED' | 'SERVICE_UNAVAILABLE' | 'NETWORK_ERROR' | 'INVALID_RESPONSE' | 'CANCELLED'; message: string }>;
export interface ChildDirectoryHttpTransport { get<T>(path: string, options?: HttpRequestOptions): Promise<T> }

function record(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null && !Array.isArray(value); }
function exactKeys(value: Record<string, unknown>, expected: readonly string[]): boolean { const a = Object.keys(value).sort(); const b = [...expected].sort(); return a.length === b.length && a.every((key, index) => key === b[index]); }
function text(value: unknown, max: number): value is string { return typeof value === 'string' && value.trim().length > 0 && value.length <= max && !CONTROL_PATTERN.test(value); }
function timezone(value: unknown): value is string { if (!text(value, 64)) return false; try { new Intl.DateTimeFormat('en-US', { timeZone: value }).format(); return true; } catch { return false; } }

function mapError(error: unknown): ChildDirectoryResult {
  if (error instanceof CreciendoApiError) {
    if (error.httpStatus === 401) return { status: 'error', code: 'UNAUTHORIZED', message: 'La sesión ya no está disponible.' };
    if (error.httpStatus >= 500) return { status: 'error', code: 'SERVICE_UNAVAILABLE', message: 'No se pudo cargar la lista de niños.' };
    if (error.code === 'NETWORK_ERROR') return { status: 'error', code: 'NETWORK_ERROR', message: 'No se pudo conectar con el servicio.' };
  }
  return { status: 'error', code: 'NETWORK_ERROR', message: 'No se pudo conectar con el servicio.' };
}

function parseDirectory(raw: unknown): readonly ChildDirectoryItem[] | null {
  if (!record(raw) || !exactKeys(raw, ['version', 'requestId', 'careSpaces']) || raw.version !== DIRECTORY_VERSION || !text(raw.requestId, 128) || !Array.isArray(raw.careSpaces) || raw.careSpaces.length > 16) return null;
  const result: ChildDirectoryItem[] = [];
  for (const space of raw.careSpaces) {
    if (!record(space) || !exactKeys(space, ['careSpaceId', 'name', 'countryOfCare', 'timeZone', 'children']) || !UUID_PATTERN.test(String(space.careSpaceId)) || !text(space.name, 160) || (space.countryOfCare !== 'CO' && space.countryOfCare !== 'US') || !timezone(space.timeZone) || !Array.isArray(space.children) || space.children.length > 32) return null;
    for (const child of space.children) {
      if (!record(child) || !exactKeys(child, ['childId', 'displayName', 'birthDate', 'countryOfCare', 'timeZone']) || !UUID_PATTERN.test(String(child.childId)) || !text(child.displayName, 160) || typeof child.birthDate !== 'string' || !DATE_PATTERN.test(child.birthDate) || (child.countryOfCare !== 'CO' && child.countryOfCare !== 'US') || !timezone(child.timeZone)) return null;
      result.push({ childId: child.childId as string, childFirstName: child.displayName.trim().normalize('NFKC'), birthDate: child.birthDate, careSpaceId: space.careSpaceId as string, careSpaceName: space.name.trim().normalize('NFKC'), countryOfCare: child.countryOfCare as 'CO' | 'US', timeZone: child.timeZone });
    }
  }
  return Object.freeze(result);
}

export class CreciendoChildDirectoryClient {
  private readonly httpClient: ChildDirectoryHttpTransport;
  private controller: AbortController | null = null;

  public constructor(httpClient?: ChildDirectoryHttpTransport) { this.httpClient = httpClient || new CreciendoHttpClient(getSupabaseClient().getAgentUrl()); }

  public async list(signal?: AbortSignal): Promise<ChildDirectoryResult> {
    const session = getSupabaseClient().getSession();
    if (!session?.accessToken) return { status: 'error', code: 'UNAUTHORIZED', message: 'La sesión ya no está disponible.' };
    if (signal?.aborted) return { status: 'error', code: 'CANCELLED', message: 'La solicitud fue cancelada.' };
    this.controller?.abort();
    const controller = new AbortController();
    this.controller = controller;
    const detach = signal ? (() => { const abort = () => controller.abort(); signal.addEventListener('abort', abort, { once: true }); return () => signal.removeEventListener('abort', abort); })() : () => undefined;
    try {
      const raw = await this.httpClient.get<unknown>(DIRECTORY_PATH, { token: session.accessToken, signal: controller.signal, timeoutMs: 15_000 });
      if (controller.signal.aborted) return { status: 'error', code: 'CANCELLED', message: 'La solicitud fue cancelada.' };
      const children = parseDirectory(raw);
      return children ? { status: 'success', children } : { status: 'error', code: 'INVALID_RESPONSE', message: 'La lista recibida no es válida.' };
    } catch (error) { return controller.signal.aborted ? { status: 'error', code: 'CANCELLED', message: 'La solicitud fue cancelada.' } : mapError(error); }
    finally { detach(); if (this.controller === controller) this.controller = null; }
  }

  public cancelPending(): void { this.controller?.abort(); this.controller = null; }
}
