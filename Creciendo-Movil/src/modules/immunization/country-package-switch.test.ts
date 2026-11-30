import { executeCountrySwitch, initializeCountrySwitch } from './country-package-switch';

describe('country-package-switch', () => {
  test('switches country package and invalidates evaluation cache keys', () => {
    let state = initializeCountrySwitch('ch_100', 'CO_PAI', 'US_ACIP');
    expect(state.currentCountry).toBe('CO_PAI');
    expect(state.targetCountry).toBe('US_ACIP');

    state = executeCountrySwitch(state);
    expect(state.currentCountry).toBe('US_ACIP');
    expect(state.invalidatedCacheKeys).toContain('immunization_schedule_ch_100_CO_PAI');
  });

  test('does nothing if current and target country packages are identical', () => {
    const state = initializeCountrySwitch('ch_100', 'CO_PAI', 'CO_PAI');
    const newState = executeCountrySwitch(state);

    expect(newState.currentCountry).toBe('CO_PAI');
    expect(newState.invalidatedCacheKeys).toHaveLength(0);
  });
});
