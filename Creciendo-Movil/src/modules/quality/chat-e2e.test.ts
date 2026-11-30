import { runChatE2eTest } from './chat-e2e';

describe('ChatE2e (CR-14-19)', () => {
  test('proves end-to-end streaming, widget rendering, and emergency red-flag interruption', () => {
    const report = runChatE2eTest({
      conversationId: 'conv-e2e-1',
      childId: 'c-child-1',
      initialMessage: 'Mi hijo tiene tirajes intercostales',
    });

    expect(report.streamSuccess).toBe(true);
    expect(report.emergencyInterrupted).toBe(true);
    expect(report.widgetRendered).toBe(true);
    expect(report.hasUnrecognizedWidgetCrash).toBe(false);
  });
});
