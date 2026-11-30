import { OnboardingStateMachine } from './onboarding-state-machine';

describe('OnboardingStateMachine Module', () => {
  test('starts at welcome step by default', () => {
    const machine = new OnboardingStateMachine();
    expect(machine.getStep()).toBe('welcome');
  });

  test('progresses through standard non-premature sequence correctly', () => {
    const machine = new OnboardingStateMachine();

    expect(machine.nextStep()).toBe('country_of_care');
    expect(machine.nextStep()).toBe('timezone');
    expect(machine.nextStep()).toBe('consent_overview');
    expect(machine.nextStep()).toBe('privacy_consent');
    expect(machine.nextStep()).toBe('care_space_choice');
    expect(machine.nextStep()).toBe('create_care_space');
    expect(machine.nextStep()).toBe('child_identity');
    expect(machine.nextStep()).toBe('birth_date');
    expect(machine.nextStep()).toBe('reference_sex');
    expect(machine.nextStep()).toBe('prematurity_question');

    // Default isPremature = false, should skip gestational_age and go to allergies
    expect(machine.nextStep()).toBe('allergies');
    expect(machine.nextStep()).toBe('guardian_relationship');
    expect(machine.nextStep()).toBe('review');
    expect(machine.nextStep()).toBe('submitting');
    expect(machine.nextStep()).toBe('completed');
  });

  test('includes gestational_age step when isPremature is set to true', () => {
    const machine = new OnboardingStateMachine('prematurity_question', false);
    machine.setPremature(true);

    expect(machine.nextStep()).toBe('gestational_age');
    expect(machine.nextStep()).toBe('allergies');
  });

  test('supports back navigation through history stack', () => {
    const machine = new OnboardingStateMachine();
    machine.nextStep(); // country_of_care
    machine.nextStep(); // timezone

    expect(machine.getStep()).toBe('timezone');
    expect(machine.previousStep()).toBe('country_of_care');
    expect(machine.previousStep()).toBe('welcome');
    expect(machine.previousStep()).toBeNull();
  });
});
