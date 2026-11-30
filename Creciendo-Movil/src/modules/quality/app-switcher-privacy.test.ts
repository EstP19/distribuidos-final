import { handleAppStateChange } from './app-switcher-privacy';

describe('AppSwitcherPrivacy (CR-14-06)', () => {
  test('enables overlay when app state moves to inactive or background', () => {
    const activeResult = handleAppStateChange('active', 'inactive');
    expect(activeResult.showOverlay).toBe(true);

    const backgroundResult = handleAppStateChange('inactive', 'background');
    expect(backgroundResult.showOverlay).toBe(true);
  });

  test('hides overlay when app state returns to active', () => {
    const foregroundResult = handleAppStateChange('background', 'active');
    expect(foregroundResult.showOverlay).toBe(false);
  });
});
