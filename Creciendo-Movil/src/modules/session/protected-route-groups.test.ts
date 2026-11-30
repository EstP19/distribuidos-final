import { CreciendoProtectedRouteGroups } from './protected-route-groups';

describe('Protected Route Groups Resolution Module', () => {
  test('returns (splash) during initial session restoration', () => {
    const target = CreciendoProtectedRouteGroups.resolveTargetGroup({
      sessionState: 'restoring',
      hasCompletedOnboarding: true,
      hasActiveChild: true,
    });
    expect(target).toBe('(splash)');
  });

  test('routes unauthenticated users to (auth) group', () => {
    const target = CreciendoProtectedRouteGroups.resolveTargetGroup({
      sessionState: 'signed_out',
      hasCompletedOnboarding: false,
      hasActiveChild: false,
    });
    expect(target).toBe('(auth)');
  });

  test('routes authenticated users needing onboarding to (onboarding) group', () => {
    const target = CreciendoProtectedRouteGroups.resolveTargetGroup({
      sessionState: 'signed_in',
      hasCompletedOnboarding: false,
      hasActiveChild: false,
    });
    expect(target).toBe('(onboarding)');
  });

  test('routes fully onboarded authenticated users to (app) group', () => {
    const target = CreciendoProtectedRouteGroups.resolveTargetGroup({
      sessionState: 'signed_in',
      hasCompletedOnboarding: true,
      hasActiveChild: true,
    });
    expect(target).toBe('(app)');
  });

  test('routes expired or revoked sessions immediately to (auth) group', () => {
    const expiredTarget = CreciendoProtectedRouteGroups.resolveTargetGroup({
      sessionState: 'expired',
      hasCompletedOnboarding: true,
      hasActiveChild: true,
    });
    expect(expiredTarget).toBe('(auth)');

    const revokedTarget = CreciendoProtectedRouteGroups.resolveTargetGroup({
      sessionState: 'revoked',
      hasCompletedOnboarding: true,
      hasActiveChild: true,
    });
    expect(revokedTarget).toBe('(auth)');
  });
});
