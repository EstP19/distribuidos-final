export interface NdjsonParserOptions {
  ignoreMalformed?: boolean;
  maxBufferLength?: number;
}

export class NdjsonParser<T = unknown> {
  private buffer = '';
  private ignoreMalformed: boolean;
  private maxBufferLength: number;

  constructor(options: NdjsonParserOptions = {}) {
    this.ignoreMalformed = options.ignoreMalformed ?? true;
    this.maxBufferLength = options.maxBufferLength ?? 1024 * 1024; // 1MB default limit
  }

  public pushChunk(chunkText: string): T[] {
    this.buffer += chunkText;

    if (this.buffer.length > this.maxBufferLength) {
      this.reset();
      throw new Error('[NdjsonParser] Buffer size limit exceeded. Stream reset.');
    }

    const lines = this.buffer.split('\n');
    // Keep the incomplete trailing fragment in the buffer
    this.buffer = lines.pop() || '';

    const parsedItems: T[] = [];

    for (const rawLine of lines) {
      const trimmed = rawLine.trim();
      if (!trimmed) continue;

      try {
        const item = JSON.parse(trimmed) as T;
        parsedItems.push(item);
      } catch {
        if (!this.ignoreMalformed) {
          throw new Error(`[NdjsonParser] Failed to parse NDJSON line: ${trimmed}`);
        }
      }
    }

    return parsedItems;
  }

  public flush(): T[] {
    const trimmed = this.buffer.trim();
    this.buffer = '';

    if (!trimmed) return [];

    try {
      const item = JSON.parse(trimmed) as T;
      return [item];
    } catch {
      if (!this.ignoreMalformed) {
        throw new Error(`[NdjsonParser] Failed to parse trailing NDJSON line: ${trimmed}`);
      }
      return [];
    }
  }

  public reset(): void {
    this.buffer = '';
  }

  public getBufferLength(): number {
    return this.buffer.length;
  }
}
