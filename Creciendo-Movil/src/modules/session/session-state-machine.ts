export type SessionState =
  | 'restoring'
  | 'signed_out'
  | 'signing_in'
  | 'signed_in'
  | 'refreshing'
  | 'expired'
  | 'signing_out'
  | 'revoked'
  | 'failed';

export interface GuardianSessionData {
  guardianId: string;
  email?: string;
  accessToken: string;
  expiresAt?: number;
}

export type SessionStateListener = (state: SessionState, session: GuardianSessionData | null) => void;

export class SessionStateMachine {
  private currentState: SessionState = 'restoring';
  private sessionData: GuardianSessionData | null = null;
  private listeners: Set<SessionStateListener> = new Set();

  public getState(): SessionState {
    return this.currentState;
  }

  public getSession(): GuardianSessionData | null {
    return this.sessionData;
  }

  public isAuthenticated(): boolean {
    return this.currentState === 'signed_in' || this.currentState === 'refreshing';
  }

  public transitionTo(nextState: SessionState, session: GuardianSessionData | null = null): void {
    this.currentState = nextState;
    this.sessionData = nextState === 'signed_in' || nextState === 'refreshing' ? session : null;

    this.listeners.forEach((listener) => {
      try {
        listener(this.currentState, this.sessionData);
      } catch (err) {
        console.error('[SessionStateMachine] Listener error:', err);
      }
    });
  }

  public subscribe(listener: SessionStateListener): () => void {
    this.listeners.add(listener);
    // Emit current state immediately to new subscriber
    listener(this.currentState, this.sessionData);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public reset(): void {
    this.currentState = 'signed_out';
    this.sessionData = null;
  }
}
