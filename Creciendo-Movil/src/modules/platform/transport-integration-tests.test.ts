import { createChildQueryKey } from './query-keys';
import { TransportIntegrationTests } from './transport-integration-tests';

describe('Transport Integration & Teardown Orchestrator', () => {
  test('cleans up in-flight requests, local drafts, and cache on child switch', () => {
    const orchestrator = new TransportIntegrationTests();
    const env = orchestrator.getEnvironment();

    const scope1 = { guardianId: 'g1', careSpaceId: 'cs1', childId: 'child_1' };
    const scope2 = { guardianId: 'g1', careSpaceId: 'cs1', childId: 'child_2' };

    // Register active request for child 1
    const controller1 = new AbortController();
    env.cancellationRegistry.register({
      id: 'req-1',
      childId: 'child_1',
      abortController: controller1,
    });

    // Save draft for child 1
    env.localDrafts.saveDraft(scope1, 'observation', 'd1', { text: 'Draft for child 1' });
    // Save draft for child 2
    env.localDrafts.saveDraft(scope2, 'observation', 'd2', { text: 'Draft for child 2' });

    // Set cache data for child 1 & child 2
    const key1 = createChildQueryKey(scope1, 'growth');
    const key2 = createChildQueryKey(scope2, 'growth');
    env.queryCache.setQueryData(key1, { weight: 8 });
    env.queryCache.setQueryData(key2, { weight: 10 });

    // Execute child switch for child 1
    const result = orchestrator.handleChildContextSwitch('child_1');

    expect(result.cancelledRequests).toBe(1);
    expect(result.deletedDrafts).toBe(1);
    expect(controller1.signal.aborted).toBe(true);

    expect(env.queryCache.getQueryData(key1)).toBeUndefined();
    expect(env.queryCache.getQueryData(key2)).toEqual({ weight: 10 });

    expect(env.localDrafts.getDraft(scope1, 'observation', 'd1')).toBeNull();
    expect(env.localDrafts.getDraft(scope2, 'observation', 'd2')).not.toBeNull();
  });

  test('fully wipes query cache, drafts, and cancels all requests on guardian logout', () => {
    const orchestrator = new TransportIntegrationTests();
    const env = orchestrator.getEnvironment();

    const scope = { guardianId: 'g1', careSpaceId: 'cs1', childId: 'child_1' };

    const controller = new AbortController();
    env.cancellationRegistry.register({ id: 'req-1', abortController: controller });
    env.localDrafts.saveDraft(scope, 'observation', 'd1', {});
    env.queryCache.setQueryData(createChildQueryKey(scope, 'growth'), { weight: 8 });

    const result = orchestrator.handleGuardianLogout();

    expect(result.cancelledRequests).toBe(1);
    expect(controller.signal.aborted).toBe(true);
    expect(env.queryCache.size()).toBe(0);
    expect(env.localDrafts.activeDraftCount()).toBe(0);
  });
});
