export type AppStateStatus = 'active' | 'background' | 'inactive' | 'unknown';

export interface AppSwitcherPrivacyState {
  showOverlay: boolean;
  appState: AppStateStatus;
}

export function handleAppStateChange(
  previousState: AppStateStatus,
  nextState: AppStateStatus
): AppSwitcherPrivacyState {
  const showOverlay = nextState === 'inactive' || nextState === 'background';
  return {
    showOverlay,
    appState: nextState,
  };
}
