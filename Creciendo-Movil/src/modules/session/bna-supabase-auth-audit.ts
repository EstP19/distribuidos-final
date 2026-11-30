export type AuditVerdict = 'APPROVED_FOR_CRECIENDO' | 'REJECTED_FOR_CRECIENDO';

export interface AuditPattern {
  name: string;
  category: 'pkce' | 'app_state_refresh' | 'route_protection' | 'deep_link' | 'session_storage' | 'demo_code';
  verdict: AuditVerdict;
  rationale: string;
}

export class BnaSupabaseAuthAudit {
  private static patterns: AuditPattern[] = [
    {
      name: 'PKCE Authorization Flow',
      category: 'pkce',
      verdict: 'APPROVED_FOR_CRECIENDO',
      rationale: 'Secure PKCE flow prevents authorization code interception on mobile native devices.',
    },
    {
      name: 'AppState Automatic Token Refresh',
      category: 'app_state_refresh',
      verdict: 'APPROVED_FOR_CRECIENDO',
      rationale: 'Refreshes session token when app returns from background state.',
    },
    {
      name: 'Protected Route Group Pattern',
      category: 'route_protection',
      verdict: 'APPROVED_FOR_CRECIENDO',
      rationale: 'Guards protected Expo Router segments based on authenticated session state.',
    },
    {
      name: 'Auth Deep-Link Dispatch',
      category: 'deep_link',
      verdict: 'APPROVED_FOR_CRECIENDO',
      rationale: 'Handles email confirmation and password reset deep links cleanly.',
    },
    {
      name: 'Large Session Storage (SecureStore Chunking)',
      category: 'session_storage',
      verdict: 'APPROVED_FOR_CRECIENDO',
      rationale: 'Splits large JWT tokens into chunks to bypass 2048-byte iOS/Android SecureStore limits.',
    },
    {
      name: 'Demo Public Avatar Policy & Migrations',
      category: 'demo_code',
      verdict: 'REJECTED_FOR_CRECIENDO',
      rationale: 'Public demo storage policies violate child privacy invariants and must not be imported.',
    },
    {
      name: 'Direct Supabase Clinical Database Queries',
      category: 'demo_code',
      verdict: 'REJECTED_FOR_CRECIENDO',
      rationale: 'Clinical commands and data must pass through Agent Trujillo backend contracts, never client DB queries.',
    },
  ];

  public static getAuditedPatterns(): readonly AuditPattern[] {
    return this.patterns;
  }

  public static evaluatePattern(name: string): AuditVerdict {
    const pattern = this.patterns.find((p) => p.name === name);
    if (!pattern) {
      throw new Error(`[BnaSupabaseAuthAudit] Unknown audit pattern: ${name}`);
    }
    return pattern.verdict;
  }

  public static isApprovedForCreciendo(name: string): boolean {
    return this.evaluatePattern(name) === 'APPROVED_FOR_CRECIENDO';
  }
}
