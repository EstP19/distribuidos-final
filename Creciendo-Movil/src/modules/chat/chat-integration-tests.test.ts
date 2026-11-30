import { runChatIntegrationTestSuite } from './chat-integration-tests';

describe('Chat Integration Suite (CR-13-35)', () => {
  test('executes end-to-end integration checks for chat session, streaming, widgets, and isolation', () => {
    const report = runChatIntegrationTestSuite();

    expect(report.sessionCreated).toBe(true);
    expect(report.streamParsedSuccessfully).toBe(true);
    expect(report.widgetsRegistered).toBe(true);
    expect(report.childSwitchIsolated).toBe(true);
    expect(report.safetyBoundaryEnforced).toBe(true);
  });
});
