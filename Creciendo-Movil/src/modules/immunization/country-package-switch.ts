import { ImmunizationScheduleCountry } from './immunization-contracts';

export interface CountryPackageSwitchState {
  currentCountry: ImmunizationScheduleCountry;
  targetCountry: ImmunizationScheduleCountry;
  childId: string;
  isSwitching: boolean;
  invalidatedCacheKeys: string[];
}

export function initializeCountrySwitch(
  childId: string,
  currentCountry: ImmunizationScheduleCountry,
  targetCountry: ImmunizationScheduleCountry
): CountryPackageSwitchState {
  return {
    childId,
    currentCountry,
    targetCountry,
    isSwitching: false,
    invalidatedCacheKeys: [],
  };
}

export function executeCountrySwitch(state: CountryPackageSwitchState): CountryPackageSwitchState {
  if (state.currentCountry === state.targetCountry) {
    return state;
  }

  // Invalidate previous country's evaluation cache keys to prevent mixing PAI & ACIP rules
  const cacheKeyToInvalidate = `immunization_schedule_${state.childId}_${state.currentCountry}`;

  return {
    ...state,
    currentCountry: state.targetCountry,
    isSwitching: false,
    invalidatedCacheKeys: [...state.invalidatedCacheKeys, cacheKeyToInvalidate],
  };
}
