import { SessionStateMachine } from './session-state-machine';
import { CreciendoAuthDeepLinks } from './auth-deep-links';
import { LogoutTransaction } from './logout-transaction';

export interface AuthLifecycleScenarioResult {
  initialState: string;
  finalState: string;
  isolationPreserved: boolean;
  cleanedUpScopes: string[];
}

export class AuthenticationIntegrationTests {
  public static async simulateFullAuthCycle(
    guardianId: string,
    careSpaceId: string
  ): Promise<AuthLifecycleScenarioResult> {
    const stateMachine = new SessionStateMachine();
    const initialState = stateMachine.getState();

    // 1. Authenticate session
    stateMachine.transitionTo('signed_in', {
      guardianId,
      email: 'guardian@creciendo.app',
      accessToken: 'valid-access-token',
    });

    // 2. Process deep link while authenticated
    const deepLinkHandler = new CreciendoAuthDeepLinks();
    deepLinkHandler.parseDeepLink('creciendo://auth/callback?code=valid-code');

    // 3. Perform complete logout transaction with scope cleanup
    const logoutTx = new LogoutTransaction();
    const cleanedUpScopes: string[] = [];

    logoutTx.registerStep('clear_guardian_scope', () => {
      cleanedUpScopes.push(`guardian:${guardianId}`);
    });
    logoutTx.registerStep('clear_child_scope', () => {
      cleanedUpScopes.push(`care_space:${careSpaceId}:child_123`);
    });
    logoutTx.registerStep('reset_state_machine', () => {
      stateMachine.reset();
    });

    await logoutTx.executeLogout();

    const finalState = stateMachine.getState();

    return {
      initialState,
      finalState,
      isolationPreserved: cleanedUpScopes.length === 2 && finalState === 'signed_out',
      cleanedUpScopes,
    };
  }
}
