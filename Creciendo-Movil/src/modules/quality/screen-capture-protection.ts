const SENSITIVE_ROUTE_PREFIXES = [
  '/(app)/chat',
  '/(app)/documents',
  '/(app)/growth',
  '/(app)/immunization',
  '/(app)/medications',
  '/(app)/journal',
  '/(app)/nutrition',
];

export interface ScreenProtectionState {
  isProtected: boolean;
  reason: string;
}

export function isSensitiveRoute(route: string): boolean {
  if (!route) return false;
  return SENSITIVE_ROUTE_PREFIXES.some((prefix) => route.startsWith(prefix));
}

export function getScreenProtectionState(route: string): ScreenProtectionState {
  const protectedRoute = isSensitiveRoute(route);
  if (protectedRoute) {
    return {
      isProtected: true,
      reason: 'Clinical privacy active for sensitive child health data.',
    };
  }
  return {
    isProtected: false,
    reason: 'Standard non-sensitive view.',
  };
}
