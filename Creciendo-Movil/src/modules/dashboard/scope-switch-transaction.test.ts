import { ScopeSwitchTransaction, type ChildContextAcquirer } from './scope-switch-transaction';
import { ActiveChildStateMachine, type ActiveChildScope } from './active-child-state';

const CHILD_1 = '11111111-1111-4111-8111-111111111111';
const CHILD_2 = '22222222-2222-4222-8222-222222222222';

function scope(childId: string, name: string): ActiveChildScope {
  return { guardianId: 'g_1', careSpaceId: 'cs_1', childId, childFirstName: name, contextToken: `signed-${childId}`, updatedAt: new Date().toISOString() };
}

describe('ScopeSwitchTransaction', () => {
  let stateMachine: ActiveChildStateMachine;
  let acquirer: jest.Mocked<ChildContextAcquirer>;

  beforeEach(() => {
    stateMachine = new ActiveChildStateMachine('g_1', 'cs_1');
    stateMachine.selectChild(scope(CHILD_1, 'Mateo'));
    acquirer = { acquireChildContext: jest.fn() };
  });

  test('cleans old scope, acquires signed context, then activates backend scope', async () => {
    acquirer.acquireChildContext.mockResolvedValue({ status: 'success', scope: scope(CHILD_2, 'Sofia') });
    const calls: string[] = [];
    const transaction = new ScopeSwitchTransaction(stateMachine, acquirer, {
      cancelRequests: () => { calls.push('requests'); }, cancelStreams: () => { calls.push('streams'); }, clearForms: () => { calls.push('forms'); },
      clearMutations: () => { calls.push('mutations'); }, clearQueries: () => { calls.push('queries'); }, unsubscribeRealtime: () => { calls.push('realtime'); },
      clearWidgets: () => { calls.push('widgets'); }, clearDrafts: () => { calls.push('drafts'); },
    });

    const result = await transaction.switchScope({ guardianId: 'g_1', careSpaceId: 'cs_1', targetChild: { childId: CHILD_2, childFirstName: 'Dato local no confiable' } });

    expect(result.status).toBe('success');
    expect(acquirer.acquireChildContext).toHaveBeenCalledWith({ guardianId: 'g_1', careSpaceId: 'cs_1', childId: CHILD_2, signal: undefined });
    expect(calls).toEqual(['requests', 'streams', 'forms', 'mutations', 'queries', 'realtime', 'widgets', 'drafts']);
    expect(stateMachine.getActiveScope()?.childId).toBe(CHILD_2);
    expect(stateMachine.getActiveScope()?.childFirstName).toBe('Sofia');
  });

  test('does not activate a rejected context and clears protected state', async () => {
    acquirer.acquireChildContext.mockResolvedValue({ status: 'error', code: 'FORBIDDEN', message: 'Not available' });
    const transaction = new ScopeSwitchTransaction(stateMachine, acquirer);

    const result = await transaction.switchScope({ guardianId: 'g_1', careSpaceId: 'cs_1', targetChild: { childId: CHILD_2, childFirstName: 'Sofia' } });

    expect(result).toMatchObject({ status: 'error', code: 'UNAUTHORIZED' });
    expect(stateMachine.getActiveScope()).toBeNull();
  });

  test('fails closed when cleanup fails', async () => {
    acquirer.acquireChildContext.mockResolvedValue({ status: 'success', scope: scope(CHILD_2, 'Sofia') });
    const transaction = new ScopeSwitchTransaction(stateMachine, acquirer, { clearQueries: () => { throw new Error('cleanup failed'); } });

    const result = await transaction.switchScope({ guardianId: 'g_1', careSpaceId: 'cs_1', targetChild: { childId: CHILD_2, childFirstName: 'Sofia' } });

    expect(result).toMatchObject({ status: 'error', code: 'CLEANUP_FAILED' });
    expect(acquirer.acquireChildContext).not.toHaveBeenCalled();
    expect(stateMachine.getActiveScope()).toBeNull();
  });

  test('rejects local targets that are not validated child identifiers', async () => {
    const transaction = new ScopeSwitchTransaction(stateMachine, acquirer);
    const result = await transaction.switchScope({ guardianId: 'g_1', careSpaceId: 'cs_1', targetChild: { childId: 'local-id', childFirstName: 'Sofia' } });

    expect(result).toMatchObject({ status: 'error', code: 'INVALID_TARGET' });
    expect(acquirer.acquireChildContext).not.toHaveBeenCalled();
  });

  test('can activate the first authorized child without a previous scope', async () => {
    acquirer.acquireChildContext.mockResolvedValue({ status: 'success', scope: scope(CHILD_2, 'Sofia') });
    const emptyMachine = new ActiveChildStateMachine('g_1', 'cs_1');
    const transaction = new ScopeSwitchTransaction(emptyMachine, acquirer);

    const result = await transaction.switchScope({ guardianId: 'g_1', careSpaceId: 'cs_1', targetChild: { childId: CHILD_2, childFirstName: 'Sofia' } });

    expect(result).toMatchObject({ status: 'success', clearedChildId: null });
    expect(emptyMachine.getActiveScope()?.childId).toBe(CHILD_2);
  });
});
