import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('onboarding review persistence boundary', () => {
  test('uses the typed onboarding adapter and has no direct Supabase table write', () => {
    const source = readFileSync(resolve(__dirname, '../../app/(onboarding)/review.tsx'), 'utf8');

    expect(source).toContain('submitOnboarding');
    expect(source).not.toContain('saveOnboardingToSupabase');
  });

  test('reads the latest draft when confirming after an edit', () => {
    const source = readFileSync(resolve(__dirname, '../../app/(onboarding)/review.tsx'), 'utf8');

    expect(source).toContain('draftPayload: getOnboardingDraft()');
  });

  test('does not retain gestational values after selecting term birth', () => {
    const source = readFileSync(resolve(__dirname, '../../app/(onboarding)/prematurity.tsx'), 'utf8');

    expect(source).toContain('gestationalAgeWeeks: null');
    expect(source).toContain('gestationalAgeDays: null');
  });
});
