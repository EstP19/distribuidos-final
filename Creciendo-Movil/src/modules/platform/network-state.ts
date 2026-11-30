export type NetworkStatus = 'online' | 'offline' | 'reconnecting' | 'captive_portal' | 'unknown';

export interface NetworkStateInfo {
  status: NetworkStatus;
  isOnline: boolean;
  isInternetReachable: boolean;
  lastCheckedAt: string;
}

export type NetworkStateListener = (info: NetworkStateInfo) => void;

export class CreciendoNetworkState {
  private currentStatus: NetworkStatus = 'online';
  private isReachable = true;
  private listeners: Set<NetworkStateListener> = new Set();

  public getNetworkState(): NetworkStateInfo {
    return {
      status: this.currentStatus,
      isOnline: this.currentStatus === 'online' || this.currentStatus === 'reconnecting',
      isInternetReachable: this.isReachable,
      lastCheckedAt: new Date().toISOString(),
    };
  }

  public setStatus(status: NetworkStatus, isReachable = true): void {
    this.currentStatus = status;
    this.isReachable = isReachable;
    const info = this.getNetworkState();
    this.listeners.forEach((listener) => {
      try {
        listener(info);
      } catch (err) {
        console.error('[NetworkState] Error in listener:', err);
      }
    });
  }

  public onNetworkStatusChange(listener: NetworkStateListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public calculateRetryDelay(attempt: number, baseDelayMs = 1000, maxDelayMs = 30000): number {
    if (attempt <= 0) return 0;
    const expDelay = baseDelayMs * Math.pow(2, attempt - 1);
    const jitter = Math.random() * 200;
    return Math.min(expDelay + jitter, maxDelayMs);
  }
}

let defaultNetworkStateInstance: CreciendoNetworkState | null = null;

export function getNetworkStateService(): CreciendoNetworkState {
  if (!defaultNetworkStateInstance) {
    defaultNetworkStateInstance = new CreciendoNetworkState();
  }
  return defaultNetworkStateInstance;
}

export function resetNetworkStateServiceInstance(): void {
  defaultNetworkStateInstance = null;
}
