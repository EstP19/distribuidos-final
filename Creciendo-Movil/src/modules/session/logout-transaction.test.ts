import { LogoutTransaction } from './logout-transaction';

describe('LogoutTransaction Module', () => {
  test('executes registered steps in ordered sequence', async () => {
    const executionOrder: string[] = [];
    const transaction = new LogoutTransaction();

    transaction.registerStep('cancel_streams', () => {
      executionOrder.push('cancel_streams');
    });
    transaction.registerStep('clear_child_context', () => {
      executionOrder.push('clear_child_context');
    });
    transaction.registerStep('clear_secure_tokens', async () => {
      executionOrder.push('clear_secure_tokens');
    });

    const result = await transaction.executeLogout();

    expect(result.success).toBe(true);
    expect(executionOrder).toEqual([
      'cancel_streams',
      'clear_child_context',
      'clear_secure_tokens',
    ]);
  });

  test('reports step failure while recording completed steps', async () => {
    const transaction = new LogoutTransaction();

    transaction.registerStep('step1', () => {});
    transaction.registerStep('failing_step', () => {
      throw new Error('Storage write lock failed');
    });

    const result = await transaction.executeLogout();

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.stepsCompleted).toEqual(['step1']);
      expect(result.errorStep).toBe('failing_step');
      expect(result.error).toBe('Storage write lock failed');
    }
  });
});
