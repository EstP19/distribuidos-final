import { CreciendoQueryCache } from './query-client';
import { RealtimeInvalidations } from './realtime-invalidations';

describe('Private Realtime Invalidations Manager', () => {
  test('processes invalidation event and triggers child cache invalidation', () => {
    const cache = new CreciendoQueryCache();
    const clearSpy = jest.spyOn(cache, 'clearChildScope');

    const manager = new RealtimeInvalidations(cache);
    const handlerMock = jest.fn();
    manager.onInvalidation(handlerMock);

    const event = {
      resource: 'growth',
      careSpaceId: 'cs_1',
      childId: 'c_100',
      version: 2,
    };

    const processed = manager.handleInvalidationEvent(event);

    expect(processed).toBe(true);
    expect(clearSpy).toHaveBeenCalledWith('c_100');
    expect(handlerMock).toHaveBeenCalledWith(event);
  });

  test('deduplicates rapid identical invalidation events within time window', () => {
    const manager = new RealtimeInvalidations(undefined, 500);
    const handlerMock = jest.fn();
    manager.onInvalidation(handlerMock);

    const event = {
      resource: 'immunization',
      careSpaceId: 'cs_1',
      childId: 'c_100',
      version: 1,
    };

    const firstResult = manager.handleInvalidationEvent(event);
    const secondResult = manager.handleInvalidationEvent(event); // immediate duplicate

    expect(firstResult).toBe(true);
    expect(secondResult).toBe(false);
    expect(handlerMock).toHaveBeenCalledTimes(1);
  });

  test('rejects malformed invalidation events safely', () => {
    const manager = new RealtimeInvalidations();
    const result = manager.handleInvalidationEvent({} as any);

    expect(result).toBe(false);
  });
});
