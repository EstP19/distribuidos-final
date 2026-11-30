import { runAuthE2eFlow } from './auth-e2e';

describe('AuthE2e (CR-14-16)', () => {
  test('proves login, token storage, and complete cache purging on logout', () => {
    const report = runAuthE2eFlow({
      guardianEmail: 'parent@example.com',
      childId: 'child-123',
    });

    expect(report.isLoggedIn).toBe(true);
    expect(report.tokensPurgedOnLogout).toBe(true);
    expect(report.cachePurgedOnLogout).toBe(true);
    expect(report.hasResidualPHI).toBe(false);
  });
});
