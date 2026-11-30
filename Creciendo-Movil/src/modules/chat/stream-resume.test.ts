import {
  StreamResumeTracker,
  buildResumeUrlParams,
} from './stream-resume';

describe('Stream Resume (CR-13-19)', () => {
  test('buildResumeUrlParams appends lastSequence and lastMessageId', () => {
    const query = buildResumeUrlParams({
      conversationId: 'c1',
      lastSequence: 14,
      lastMessageId: 'm-12',
    });

    expect(query).toContain('lastSequence=14');
    expect(query).toContain('lastMessageId=m-12');
  });

  test('StreamResumeTracker suppresses duplicate sequences during reconnect', () => {
    const tracker = new StreamResumeTracker('c1');
    expect(tracker.shouldProcessSequence(1)).toBe(true);
    tracker.recordSequence(1);

    expect(tracker.shouldProcessSequence(1)).toBe(false); // duplicate sequence suppressed
    expect(tracker.shouldProcessSequence(2)).toBe(true);
  });
});
