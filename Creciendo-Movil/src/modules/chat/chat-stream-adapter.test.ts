import { ChatStreamAdapter } from './chat-stream-adapter';
import { StreamEvent } from './chat-contracts';

describe('ChatStreamAdapter (CR-13-18)', () => {
  test('parses NDJSON lines chunk by chunk and dispatches parsed StreamEvents', () => {
    const events: StreamEvent[] = [];
    const adapter = new ChatStreamAdapter({
      conversationId: 'c1',
      onEvent: (evt) => events.push(evt),
    });

    const chunk1 = '{"event":"delta","conversationId":"c1","messageId":"m1","deltaText":"Hola "}\n{"event":"delta","conversationId":"c1","messageId":"m1"';
    const chunk2 = ',"deltaText":"mamá"}\n{"event":"done","conversationId":"c1","messageId":"m1"}\n';

    adapter.pushChunk(chunk1);
    expect(events.length).toBe(1);
    expect(events[0].event).toBe('delta');

    adapter.pushChunk(chunk2);
    expect(events.length).toBe(3);
    expect(events[1].event).toBe('delta');
    expect(events[2].event).toBe('done');
  });

  test('handles malformed NDJSON line gracefully by ignoring or emitting error event', () => {
    const events: StreamEvent[] = [];
    const adapter = new ChatStreamAdapter({
      conversationId: 'c1',
      onEvent: (evt) => events.push(evt),
    });

    adapter.pushChunk('NOT_VALID_JSON\n{"event":"done","conversationId":"c1","messageId":"m1"}\n');
    expect(events.length).toBe(1);
    expect(events[0].event).toBe('done');
  });
});
