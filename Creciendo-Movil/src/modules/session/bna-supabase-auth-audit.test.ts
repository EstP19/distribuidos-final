import { BnaSupabaseAuthAudit } from './bna-supabase-auth-audit';

describe('BNA Supabase Auth Audit Inspector', () => {
  test('returns audited patterns list', () => {
    const patterns = BnaSupabaseAuthAudit.getAuditedPatterns();
    expect(patterns.length).toBeGreaterThanOrEqual(6);
  });

  test('approves core native auth infrastructure patterns', () => {
    expect(BnaSupabaseAuthAudit.isApprovedForCreciendo('PKCE Authorization Flow')).toBe(true);
    expect(BnaSupabaseAuthAudit.isApprovedForCreciendo('AppState Automatic Token Refresh')).toBe(true);
    expect(BnaSupabaseAuthAudit.isApprovedForCreciendo('Protected Route Group Pattern')).toBe(true);
    expect(BnaSupabaseAuthAudit.isApprovedForCreciendo('Large Session Storage (SecureStore Chunking)')).toBe(true);
  });

  test('rejects demo migrations, public avatar policy, and direct clinical DB queries', () => {
    expect(BnaSupabaseAuthAudit.isApprovedForCreciendo('Demo Public Avatar Policy & Migrations')).toBe(false);
    expect(BnaSupabaseAuthAudit.isApprovedForCreciendo('Direct Supabase Clinical Database Queries')).toBe(false);
  });

  test('throws error for unknown pattern names', () => {
    expect(() => BnaSupabaseAuthAudit.evaluatePattern('Unknown Pattern')).toThrow(
      'Unknown audit pattern'
    );
  });
});
