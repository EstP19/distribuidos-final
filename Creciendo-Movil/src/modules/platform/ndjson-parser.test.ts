import { NdjsonParser } from './ndjson-parser';

describe('Incremental NDJSON Parser Module', () => {
  test('parses full NDJSON chunks separated by newlines', () => {
    const parser = new NdjsonParser<{ event: string }>();
    const items = parser.pushChunk('{"event":"start"}\n{"event":"data"}\n');

    expect(items).toEqual([{ event: 'start' }, { event: 'data' }]);
    expect(parser.getBufferLength()).toBe(0);
  });

  test('handles split chunk boundaries cleanly across multiple pushes', () => {
    const parser = new NdjsonParser<{ id: number }>();

    // Partial chunk push 1
    const items1 = parser.pushChunk('{"id":1}\n{"id":');
    expect(items1).toEqual([{ id: 1 }]);
    expect(parser.getBufferLength()).toBe(6); // '{"id":'

    // Partial chunk push 2 completing the line
    const items2 = parser.pushChunk('2}\n');
    expect(items2).toEqual([{ id: 2 }]);
    expect(parser.getBufferLength()).toBe(0);
  });

  test('flushes trailing item on stream completion', () => {
    const parser = new NdjsonParser<{ status: string }>();
    parser.pushChunk('{"status":"done"}'); // No trailing newline

    const flushed = parser.flush();
    expect(flushed).toEqual([{ status: 'done' }]);
    expect(parser.getBufferLength()).toBe(0);
  });

  test('handles malformed lines based on ignoreMalformed setting', () => {
    const tolerantParser = new NdjsonParser({ ignoreMalformed: true });
    const items = tolerantParser.pushChunk('{"valid":true}\nnot-json-line\n{"valid":false}\n');

    expect(items).toEqual([{ valid: true }, { valid: false }]);

    const strictParser = new NdjsonParser({ ignoreMalformed: false });
    expect(() => strictParser.pushChunk('invalid-json\n')).toThrow('Failed to parse NDJSON line');
  });
});
