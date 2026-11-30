import { CancellationRegistry } from './cancellation-registry';
import { CreciendoLocalDrafts } from './local-drafts';
import { CreciendoQueryCache } from './query-client';
import { RealtimeInvalidations } from './realtime-invalidations';
import { CreciendoSecureKeyValue } from './secure-key-value';

export interface TransportEnvironment {
  queryCache: CreciendoQueryCache;
  cancellationRegistry: CancellationRegistry;
  localDrafts: CreciendoLocalDrafts;
  secureKeyValue: CreciendoSecureKeyValue;
  realtimeInvalidations: RealtimeInvalidations;
}

export class TransportIntegrationTests {
  private env: TransportEnvironment;

  constructor(envOverride?: Partial<TransportEnvironment>) {
    const queryCache = envOverride?.queryCache || new CreciendoQueryCache();
    const cancellationRegistry = envOverride?.cancellationRegistry || new CancellationRegistry();
    const localDrafts = envOverride?.localDrafts || new CreciendoLocalDrafts();
    const secureKeyValue = envOverride?.secureKeyValue || new CreciendoSecureKeyValue();
    const realtimeInvalidations =
      envOverride?.realtimeInvalidations || new RealtimeInvalidations(queryCache);

    this.env = {
      queryCache,
      cancellationRegistry,
      localDrafts,
      secureKeyValue,
      realtimeInvalidations,
    };
  }

  public getEnvironment(): TransportEnvironment {
    return this.env;
  }

  public handleChildContextSwitch(previousChildId: string): {
    cancelledRequests: number;
    deletedDrafts: number;
  } {
    const cancelledRequests = this.env.cancellationRegistry.cancelChildScope(
      previousChildId,
      'Active child switched'
    );
    const deletedDrafts = this.env.localDrafts.clearChildDrafts(previousChildId);
    this.env.queryCache.clearChildScope(previousChildId);

    return {
      cancelledRequests,
      deletedDrafts,
    };
  }

  public handleGuardianLogout(): {
    cancelledRequests: number;
  } {
    const cancelledRequests = this.env.cancellationRegistry.cancelAll('Guardian logged out');
    this.env.queryCache.clearAll();
    this.env.localDrafts.clearAll();
    this.env.realtimeInvalidations.reset();

    return {
      cancelledRequests,
    };
  }
}
