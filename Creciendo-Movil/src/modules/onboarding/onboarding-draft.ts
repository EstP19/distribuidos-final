export interface OnboardingDraftPayload {
  version: number;
  guardianId: string;
  countryOfCare?: string;
  timezone?: string;
  privacyConsentAccepted?: boolean;
  careSpaceOption?: 'create' | 'join';
  careSpaceName?: string;
  childFirstName?: string;
  childLastName?: string;
  familyNames?: string;
  preferredName?: string;
  birthDate?: string;
  timeOfBirth?: string;
  birthTimeZone?: string;
  referenceSex?: 'male' | 'female';
  isPremature?: boolean;
  gestationalAgeWeeks?: number;
  gestationalAgeDays?: number;
  birthWeightGrams?: number;
  birthLengthCm?: number;
  birthHeadCircumferenceCm?: number;
  allergies?: string[];
  relationshipToChild?: string;
  updatedAt: string;
}

export interface KeyValueStore {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
}

export class CreciendoOnboardingDraft {
  private static DRAFT_VERSION = 1;
  private storage: KeyValueStore;

  constructor(storage: KeyValueStore) {
    this.storage = storage;
  }

  private getDraftKey(guardianId: string): string {
    return `onboarding_draft_v${CreciendoOnboardingDraft.DRAFT_VERSION}_${guardianId}`;
  }

  public async saveDraft(
    guardianId: string,
    draftData: Partial<Omit<OnboardingDraftPayload, 'version' | 'guardianId' | 'updatedAt'>>
  ): Promise<OnboardingDraftPayload> {
    const key = this.getDraftKey(guardianId);
    const existing = await this.loadDraft(guardianId);

    const updatedPayload: OnboardingDraftPayload = {
      ...existing,
      ...draftData,
      version: CreciendoOnboardingDraft.DRAFT_VERSION,
      guardianId,
      updatedAt: new Date().toISOString(),
    };

    await this.storage.setItem(key, JSON.stringify(updatedPayload));
    return updatedPayload;
  }

  public async loadDraft(guardianId: string): Promise<OnboardingDraftPayload | null> {
    const key = this.getDraftKey(guardianId);
    try {
      const raw = await this.storage.getItem(key);
      if (!raw) return null;

      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || parsed.guardianId !== guardianId) {
        await this.clearDraft(guardianId);
        return null;
      }

      return parsed as OnboardingDraftPayload;
    } catch {
      // Recovery after corruption: remove bad draft
      await this.clearDraft(guardianId);
      return null;
    }
  }

  public async clearDraft(guardianId: string): Promise<void> {
    const key = this.getDraftKey(guardianId);
    await this.storage.removeItem(key);
  }
}
