import { SessionState } from './session-state-machine';

export type RouteGroupTarget = '(splash)' | '(auth)' | '(onboarding)' | '(app)';

export interface RouteGroupContext {
  sessionState: SessionState;
  hasCompletedOnboarding: boolean;
  hasActiveChild: boolean;
}

export class CreciendoProtectedRouteGroups {
  public static resolveTargetGroup(context: RouteGroupContext): RouteGroupTarget {
    const { sessionState, hasCompletedOnboarding, hasActiveChild } = context;

    // While session is restoring from storage, keep user on splash / initial loading gate
    if (sessionState === 'restoring') {
      return '(splash)';
    }

    // Signed out or auth error states redirect to auth stack
    if (
      sessionState === 'signed_out' ||
      sessionState === 'expired' ||
      sessionState === 'revoked' ||
      sessionState === 'failed' ||
      sessionState === 'signing_out'
    ) {
      return '(auth)';
    }

    // Authentication in progress or active session
    if (sessionState === 'signed_in' || sessionState === 'refreshing' || sessionState === 'signing_in') {
      if (!hasCompletedOnboarding || !hasActiveChild) {
        return '(onboarding)';
      }
      return '(app)';
    }

    return '(auth)';
  }

  public static isRouteInGroup(pathname: string, group: RouteGroupTarget): boolean {
    if (!pathname) return false;
    return pathname.includes(group);
  }
}
