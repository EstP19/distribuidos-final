import { ResumableStream, StreamEvent, StreamStatus } from './resumable-stream';

describe('Resumable Stream Transport Module', () => {
  test('processes incoming events and updates sequence tracking', () => {
    const eventsReceived: StreamEvent[] = [];
    const statusChanges: StreamStatus[] = [];

    const stream = new ResumableStream({
      onEvent: (evt) => eventsReceived.push(evt),
      onStatusChange: (status) => statusChanges.push(status),
    });

    stream.processChunk('{"seq":1,"event":"chunk","data":"Hello"}\n');
    stream.processChunk('{"seq":2,"event":"chunk","data":" World"}\n');

    expect(eventsReceived.length).toBe(2);
    expect(stream.getLastSeq()).toBe(2);
    expect(statusChanges).toContain('streaming');
  });

  test('suppresses duplicate or past sequence numbers', () => {
    const eventsReceived: StreamEvent[] = [];

    const stream = new ResumableStream({
      initialSeq: 5,
      onEvent: (evt) => eventsReceived.push(evt),
    });

    // Replayed event with seq <= 5
    stream.processChunk('{"seq":4,"event":"old_data","data":"Old"}\n');
    stream.processChunk('{"seq":5,"event":"old_data","data":"Old"}\n');

    // New event with seq 6
    stream.processChunk('{"seq":6,"event":"new_data","data":"New"}\n');

    expect(eventsReceived.length).toBe(1);
    expect(eventsReceived[0].seq).toBe(6);
    expect(stream.getLastSeq()).toBe(6);
  });

  test('transitions to completed status on DONE event', () => {
    const statusChanges: StreamStatus[] = [];

    const stream = new ResumableStream({
      onStatusChange: (status) => statusChanges.push(status),
    });

    stream.processChunk('{"seq":1,"event":"chunk","data":"Text"}\n');
    stream.processChunk('{"seq":2,"event":"DONE","data":{}}\n');

    expect(stream.getStatus()).toBe('completed');
  });

  test('discards late chunks when stream is cancelled', () => {
    const eventsReceived: StreamEvent[] = [];

    const stream = new ResumableStream({
      onEvent: (evt) => eventsReceived.push(evt),
    });

    stream.processChunk('{"seq":1,"event":"chunk","data":"A"}\n');
    stream.cancel();

    stream.processChunk('{"seq":2,"event":"chunk","data":"B"}\n');

    expect(eventsReceived.length).toBe(1);
    expect(stream.getStatus()).toBe('cancelled');
  });
});
