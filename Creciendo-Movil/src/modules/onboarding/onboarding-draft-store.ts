import { getSupabaseClient } from '../platform/supabase-client';

export interface OnboardingFormState {
  consentsAccepted: boolean;
  privacyAccepted: boolean;
  careSpaceName: string;
  relationshipToChild: string;
  childName: string;
  familyNames?: string;
  preferredName?: string;
  birthDate: string;
  timeOfBirth?: string;
  birthTimeZone?: string;
  referenceSex: 'male' | 'female' | null;
  isPremature: boolean | null;
  gestationalAgeWeeks: number | null;
  gestationalAgeDays?: number | null;
  birthWeightGrams?: number | null;
  birthLengthCm?: number | null;
  birthHeadCircumferenceCm?: number | null;
  allergies: string[];
  country: 'CO' | 'US' | '';
  timezone: string;
}

const initialDraft: OnboardingFormState = {
  consentsAccepted: false,
  privacyAccepted: false,
  careSpaceName: '',
  relationshipToChild: '',
  childName: '',
  familyNames: '',
  preferredName: '',
  birthDate: '',
  timeOfBirth: '',
  birthTimeZone: '',
  referenceSex: null,
  isPremature: null,
  gestationalAgeWeeks: null,
  gestationalAgeDays: null,
  birthWeightGrams: null,
  birthLengthCm: null,
  birthHeadCircumferenceCm: null,
  allergies: [],
  country: '',
  timezone: 'America/Bogota',
};

let draftStore: OnboardingFormState = { ...initialDraft };
let draftGuardianId: string | null = null;

function ensureDraftOwner(): void {
  const guardianId = getSupabaseClient().getSession()?.guardianId ?? null;
  if (guardianId !== draftGuardianId) {
    draftStore = { ...initialDraft, allergies: [] };
    draftGuardianId = guardianId;
  }
}

export const updateOnboardingDraft = (partial: Partial<OnboardingFormState>) => {
  ensureDraftOwner();
  draftStore = { ...draftStore, ...partial };
};

export const getOnboardingDraft = (): OnboardingFormState => {
  ensureDraftOwner();
  return draftStore;
};

export const resetOnboardingDraft = () => {
  draftStore = { ...initialDraft, allergies: [] };
  draftGuardianId = getSupabaseClient().getSession()?.guardianId ?? null;
};

