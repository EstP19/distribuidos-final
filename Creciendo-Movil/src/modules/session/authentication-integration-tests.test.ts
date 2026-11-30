import { AuthenticationIntegrationTests } from './authentication-integration-tests';

describe('Auth Lifecycle and Guardian Isolation Integration Tests', () => {
  test('executes end-to-end auth cycle and verifies complete scope isolation and state cleanup', async () => {
    const result = await AuthenticationIntegrationTests.simulateFullAuthCycle(
      'guardian_alpha_01',
      'care_space_789'
    );

    expect(result.initialState).toBe('restoring');
    expect(result.finalState).toBe('signed_out');
    expect(result.isolationPreserved).toBe(true);
    expect(result.cleanedUpScopes).toContain('guardian:guardian_alpha_01');
    expect(result.cleanedUpScopes).toContain('care_space:care_space_789:child_123');
  });
});
