import { BNA_REGISTRY_AUDIT, BNA_SUPABASE_AUTH_POLICY, getBnaAuditSummary } from '../../src/ui/bna-registry-audit';

describe('BNA UI Registry Audit Contract', () => {
  test('audits candidate BNA UI components for Expo 57 and New Architecture', () => {
    const summary = getBnaAuditSummary();
    expect(summary.totalAudited).toBeGreaterThan(0);
    expect(summary.compatibleCount).toBe(summary.totalAudited);
    expect(summary.adoptedCount).toBeGreaterThan(0);
  });

  test('verifies BNA UI components map to Creciendo-owned UI target paths', () => {
    Object.values(BNA_REGISTRY_AUDIT).forEach((entry) => {
      expect(entry.expo57Compatible).toBe(true);
      expect(entry.newArchitectureCompatible).toBe(true);
      if (entry.adoptionRecommendation.startsWith('adopt')) {
        expect(entry.creciendoTargetModule).toMatch(/^src\/ui\//);
      }
    });
  });

  test('enforces Supabase Auth isolation policy and forbids copying starter migrations', () => {
    expect(BNA_SUPABASE_AUTH_POLICY.copyClinicalQueries).toBe(false);
    expect(BNA_SUPABASE_AUTH_POLICY.copyDemoMigrations).toBe(false);
    expect(BNA_SUPABASE_AUTH_POLICY.copyPublicAvatarPolicy).toBe(false);
    expect(BNA_SUPABASE_AUTH_POLICY.isolationRules).toHaveLength(3);
  });
});
