import { getScreenProtectionState, isSensitiveRoute } from './screen-capture-protection';

describe('ScreenCaptureProtection (CR-14-05)', () => {
  test('identifies clinical, chat, and document routes as sensitive', () => {
    expect(isSensitiveRoute('/(app)/chat')).toBe(true);
    expect(isSensitiveRoute('/(app)/documents')).toBe(true);
    expect(isSensitiveRoute('/(app)/growth')).toBe(true);
    expect(isSensitiveRoute('/(dev)/ui-catalog')).toBe(false);
  });

  test('returns active protection state for sensitive routes', () => {
    const state = getScreenProtectionState('/(app)/chat/123');
    expect(state.isProtected).toBe(true);
    expect(state.reason).toContain('Clinical privacy active');
  });
});
