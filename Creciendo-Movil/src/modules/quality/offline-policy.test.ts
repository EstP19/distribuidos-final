import { evaluateOfflineOperation } from './offline-policy';

describe('OfflinePolicy (CR-14-08)', () => {
  test('allows offline reading of cached records with stale warning banner', () => {
    const res = evaluateOfflineOperation('READ_GROWTH_HISTORY', true);
    expect(res.allowed).toBe(true);
    expect(res.isStaleWarningRequired).toBe(true);
  });

  test('blocks live AI streaming and remote mutation when offline', () => {
    const res = evaluateOfflineOperation('STREAM_CHAT_MESSAGE', true);
    expect(res.allowed).toBe(false);
    expect(res.reason).toContain('Requiere conexión a internet activa');
  });
});
