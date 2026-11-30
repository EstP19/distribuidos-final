import { NdjsonParser } from './ndjson-parser';

export interface StreamEvent {
  seq: number;
  event: string;
  data: unknown;
  timestamp?: string;
}

export type StreamStatus = 'idle' | 'connecting' | 'streaming' | 'completed' | 'error' | 'cancelled';

export interface ResumableStreamOptions {
  onEvent?: (event: StreamEvent) => void;
  onStatusChange?: (status: StreamStatus) => void;
  onError?: (error: Error) => void;
  initialSeq?: number;
}

export class ResumableStream {
  private status: StreamStatus = 'idle';
  private lastSeq: number;
  private parser: NdjsonParser<StreamEvent>;
  private onEvent?: (event: StreamEvent) => void;
  private onStatusChange?: (status: StreamStatus) => void;
  private onError?: (error: Error) => void;

  constructor(options: ResumableStreamOptions = {}) {
    this.lastSeq = options.initialSeq ?? 0;
    this.onEvent = options.onEvent;
    this.onStatusChange = options.onStatusChange;
    this.onError = options.onError;
    this.parser = new NdjsonParser<StreamEvent>({ ignoreMalformed: true });
  }

  public getStatus(): StreamStatus {
    return this.status;
  }

  public getLastSeq(): number {
    return this.lastSeq;
  }

  public processChunk(chunkText: string): void {
    if (this.status === 'cancelled' || this.status === 'completed') {
      return; // Discard late chunks after cancellation or completion
    }

    if (this.status === 'idle' || this.status === 'connecting') {
      this.setStatus('streaming');
    }

    try {
      const events = this.parser.pushChunk(chunkText);
      this.handleEvents(events);
    } catch (err: any) {
      this.handleError(err instanceof Error ? err : new Error(String(err)));
    }
  }

  public endStream(): void {
    if (this.status === 'cancelled' || this.status === 'completed') return;

    try {
      const remainingEvents = this.parser.flush();
      this.handleEvents(remainingEvents);
      this.setStatus('completed');
    } catch (err: any) {
      this.handleError(err instanceof Error ? err : new Error(String(err)));
    }
  }

  public cancel(): void {
    if (this.status === 'cancelled') return;
    this.parser.reset();
    this.setStatus('cancelled');
  }

  private handleEvents(events: StreamEvent[]): void {
    for (const evt of events) {
      if (!evt || typeof evt.seq !== 'number') continue;

      // Duplicate suppression & sequence ordering check
      if (evt.seq <= this.lastSeq) {
        continue; // Ignore duplicate or out-of-order previous event
      }

      this.lastSeq = evt.seq;

      if (evt.event === 'DONE' || evt.event === 'DONE_STREAM') {
        this.onEvent?.(evt);
        this.setStatus('completed');
        return;
      }

      if (evt.event === 'ERROR') {
        const errorMsg = typeof evt.data === 'string' ? evt.data : JSON.stringify(evt.data);
        this.handleError(new Error(`Stream error event: ${errorMsg}`));
        return;
      }

      this.onEvent?.(evt);
    }
  }

  private setStatus(newStatus: StreamStatus): void {
    if (this.status === newStatus) return;
    this.status = newStatus;
    this.onStatusChange?.(newStatus);
  }

  private handleError(err: Error): void {
    this.setStatus('error');
    this.onError?.(err);
  }
}
