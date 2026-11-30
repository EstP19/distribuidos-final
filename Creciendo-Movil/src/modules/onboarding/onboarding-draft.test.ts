import { CreciendoOnboardingDraft, KeyValueStore } from './onboarding-draft';

describe('CreciendoOnboardingDraft Module', () => {
  const createMockStorage = (): KeyValueStore => {
    const memory = new Map<string, string>();
    return {
      getItem: jest.fn(async (key: string) => memory.get(key) || null),
      setItem: jest.fn(async (key: string, val: string) => {
        memory.set(key, val);
      }),
      removeItem: jest.fn(async (key: string) => {
        memory.delete(key);
      }),
    };
  };

  test('saves and loads onboarding draft for specified guardian ID', async () => {
    const storage = createMockStorage();
    const draftManager = new CreciendoOnboardingDraft(storage);

    await draftManager.saveDraft('guardian_123', {
      countryOfCare: 'CO',
      childFirstName: 'Mateo',
      isPremature: true,
    });

    const loaded = await draftManager.loadDraft('guardian_123');
    expect(loaded).not.toBeNull();
    expect(loaded?.guardianId).toBe('guardian_123');
    expect(loaded?.countryOfCare).toBe('CO');
    expect(loaded?.childFirstName).toBe('Mateo');
    expect(loaded?.isPremature).toBe(true);
  });

  test('partitions drafts so guardian_456 cannot load guardian_123 draft', async () => {
    const storage = createMockStorage();
    const draftManager = new CreciendoOnboardingDraft(storage);

    await draftManager.saveDraft('guardian_123', {
      childFirstName: 'Mateo',
    });

    const loadedOther = await draftManager.loadDraft('guardian_456');
    expect(loadedOther).toBeNull();
  });

  test('handles corrupted JSON payload gracefully by clearing invalid draft', async () => {
    const storage = createMockStorage();
    const draftManager = new CreciendoOnboardingDraft(storage);

    // Inject corrupted JSON
    await storage.setItem('onboarding_draft_v1_guardian_bad', '{ invalid JSON');

    const loaded = await draftManager.loadDraft('guardian_bad');
    expect(loaded).toBeNull();

    // Verify it was removed from storage
    const retryRaw = await storage.getItem('onboarding_draft_v1_guardian_bad');
    expect(retryRaw).toBeNull();
  });
});
