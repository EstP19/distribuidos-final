import { StreamEvent } from './resumable-stream';

export interface MockHttpResponse<T = unknown> {
  data: T;
  status: number;
  headers: Record<string, string>;
  ok: boolean;
}

export interface MockEndpointHandler {
  status?: number;
  data?: unknown;
  headers?: Record<string, string>;
  delayMs?: number;
  shouldFail?: boolean;
  errorMessage?: string;
  streamEvents?: StreamEvent[];
}

export class MockTransport {
  private handlers = new Map<string, MockEndpointHandler>();

  public registerHandler(path: string, handler: MockEndpointHandler): void {
    this.handlers.set(path, handler);
  }

  public async mockFetch<T = unknown>(
    path: string,
    options?: { signal?: AbortSignal }
  ): Promise<MockHttpResponse<T>> {
    const handler = this.handlers.get(path);

    if (!handler) {
      return {
        data: null as any,
        status: 404,
        headers: {},
        ok: false,
      };
    }

    if (handler.delayMs) {
      await new Promise((resolve, reject) => {
        const timer = setTimeout(resolve, handler.delayMs);
        if (options?.signal) {
          options.signal.addEventListener('abort', () => {
            clearTimeout(timer);
            reject(new Error('Request aborted'));
          });
        }
      });
    }

    if (options?.signal?.aborted) {
      throw new Error('Request aborted');
    }

    if (handler.shouldFail) {
      throw new Error(handler.errorMessage || '[MockTransport] Simulated network error');
    }

    const status = handler.status ?? 200;
    return {
      data: handler.data as T,
      status,
      headers: handler.headers ?? {},
      ok: status >= 200 && status < 300,
    };
  }

  public mockNdjsonStream(path: string): string {
    const handler = this.handlers.get(path);
    if (!handler || !handler.streamEvents) {
      return '{"seq":1,"event":"DONE"}\n';
    }

    return handler.streamEvents.map((evt) => JSON.stringify(evt)).join('\n') + '\n';
  }

  public clearHandlers(): void {
    this.handlers.clear();
  }
}
