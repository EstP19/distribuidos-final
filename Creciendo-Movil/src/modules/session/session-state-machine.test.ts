import { GuardianSessionData, SessionState, SessionStateMachine } from './session-state-machine';

describe('Session Provider State Machine', () => {
  test('starts in restoring state', () => {
    const machine = new SessionStateMachine();
    expect(machine.getState()).toBe('restoring');
    expect(machine.isAuthenticated()).toBe(false);
  });

  test('transitions to signed_in with guardian session data', () => {
    const machine = new SessionStateMachine();
    const mockSession: GuardianSessionData = {
      guardianId: 'g_100',
      email: 'guardian@creciendo.app',
      accessToken: 'valid-jwt-token',
    };

    machine.transitionTo('signed_in', mockSession);

    expect(machine.getState()).toBe('signed_in');
    expect(machine.isAuthenticated()).toBe(true);
    expect(machine.getSession()?.guardianId).toBe('g_100');
  });

  test('clears session data when transitioning to signed_out or revoked', () => {
    const machine = new SessionStateMachine();
    machine.transitionTo('signed_in', {
      guardianId: 'g_100',
      accessToken: 'token',
    });

    machine.transitionTo('signed_out');
    expect(machine.getState()).toBe('signed_out');
    expect(machine.getSession()).toBeNull();
    expect(machine.isAuthenticated()).toBe(false);
  });

  test('notifies subscribers on state transition', () => {
    const machine = new SessionStateMachine();
    const statesRecorded: SessionState[] = [];

    const unsubscribe = machine.subscribe((state) => {
      statesRecorded.push(state);
    });

    machine.transitionTo('signing_in');
    machine.transitionTo('signed_in', { guardianId: 'g1', accessToken: 'tok' });
    machine.transitionTo('signing_out');
    machine.transitionTo('signed_out');

    expect(statesRecorded).toEqual(['restoring', 'signing_in', 'signed_in', 'signing_out', 'signed_out']);

    unsubscribe();
  });
});
