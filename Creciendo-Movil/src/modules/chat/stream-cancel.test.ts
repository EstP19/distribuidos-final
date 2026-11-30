import {
  StreamCancelController,
  createCancelStreamPayload,
} from './stream-cancel';

describe('Stream Cancel (CR-13-20)', () => {
  test('createCancelStreamPayload creates cancel payload with reason', () => {
    const payload = createCancelStreamPayload('c1', 'user_requested');
    expect(payload.conversationId).toBe('c1');
    expect(payload.reason).toBe('user_requested');
    expect(payload.idempotencyKey).toContain('cancel-c1');
  });

  test('StreamCancelController manages AbortController per conversation', () => {
    const controller = new StreamCancelController();
    const abortSignal = controller.getSignal('c1');

    expect(abortSignal.aborted).toBe(false);

    controller.cancelStream('c1', 'user_requested');
    expect(abortSignal.aborted).toBe(true);
    expect(controller.isCancelled('c1')).toBe(true);
  });
});
