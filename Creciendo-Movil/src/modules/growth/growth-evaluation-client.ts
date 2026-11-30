import type { ActiveChildScope } from '../dashboard/active-child-state';
import { GrowthClient } from './growth-client';
import type { BackendGrowthSummaryPoint, GrowthEvaluationResult } from './growth-contracts';

export interface GrowthEvaluationQuery {
  readonly scope: ActiveChildScope;
  readonly signal?: AbortSignal;
}

export type GrowthEvaluationResponse =
  | Readonly<{ status: 'unavailable'; code: 'UNSUPPORTED_PACKAGE'; evaluations: readonly GrowthEvaluationResult[]; packageVersion: null }>
  | Readonly<{ status: 'ready'; points: readonly BackendGrowthSummaryPoint[] }>
  | Readonly<{ status: 'error'; code: 'UNAUTHORIZED' | 'CONFLICT' | 'SERVICE_UNAVAILABLE' | 'NETWORK_ERROR'; message: string }>;

export interface GrowthEvaluationClientOptions {
  readonly growthClient?: GrowthClient;
}

export class GrowthEvaluationClient {
  private readonly growthClient: GrowthClient;

  public constructor(options: GrowthEvaluationClientOptions = {}) {
    this.growthClient = options.growthClient ?? new GrowthClient();
  }

  public async getEvaluations(query: GrowthEvaluationQuery): Promise<GrowthEvaluationResponse> {
    const result = await this.growthClient.getGrowthSummary({ scope: query.scope, signal: query.signal });
    if (!result.ok) {
      if (result.code === 'NOT_AUTHORIZED') return { status: 'error', code: 'UNAUTHORIZED', message: 'No se pudo autorizar el contexto del niño.' };
      if (result.code === 'CONFLICT') return { status: 'error', code: 'CONFLICT', message: 'El contexto del niño cambió.' };
      if (result.code === 'SERVICE_UNAVAILABLE') return { status: 'error', code: 'SERVICE_UNAVAILABLE', message: 'El servicio de crecimiento no está disponible.' };
      return { status: 'error', code: 'NETWORK_ERROR', message: 'No se pudo consultar el servicio de crecimiento.' };
    }
    if (result.status === 'ready') return { status: 'ready', points: result.points };
    return { status: 'unavailable', code: 'UNSUPPORTED_PACKAGE', evaluations: [], packageVersion: null };
  }
}

export const growthEvaluationClient = new GrowthEvaluationClient();
