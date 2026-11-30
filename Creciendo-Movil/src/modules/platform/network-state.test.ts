import { CreciendoNetworkState, getNetworkStateService, resetNetworkStateServiceInstance } from './network-state';

describe('Connectivity and Retry State Manager', () => {
  beforeEach(() => {
    resetNetworkStateServiceInstance();
  });

  test('reports current network state and notifies listeners on change', () => {
    const service = new CreciendoNetworkState();
    const listenerMock = jest.fn();

    const unsubscribe = service.onNetworkStatusChange(listenerMock);

    service.setStatus('offline', false);
    expect(listenerMock).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'offline',
        isOnline: false,
        isInternetReachable: false,
      })
    );

    service.setStatus('reconnecting', true);
    expect(listenerMock).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'reconnecting',
        isOnline: true,
      })
    );

    unsubscribe();
  });

  test('calculates exponential backoff delay with max cap', () => {
    const service = new CreciendoNetworkState();

    const delay0 = service.calculateRetryDelay(0);
    const delay1 = service.calculateRetryDelay(1, 1000, 30000);
    const delay2 = service.calculateRetryDelay(2, 1000, 30000);
    const delay10 = service.calculateRetryDelay(10, 1000, 30000);

    expect(delay0).toBe(0);
    expect(delay1).toBeGreaterThanOrEqual(1000);
    expect(delay2).toBeGreaterThanOrEqual(2000);
    expect(delay10).toBeLessThanOrEqual(30200); // capped at max 30000 + 200 jitter
  });

  test('provides singleton instance via getNetworkStateService', () => {
    const inst1 = getNetworkStateService();
    const inst2 = getNetworkStateService();
    expect(inst1).toBe(inst2);
  });
});
