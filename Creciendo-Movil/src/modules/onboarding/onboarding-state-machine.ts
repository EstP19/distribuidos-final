export type OnboardingStep =
  | 'welcome'
  | 'country_of_care'
  | 'timezone'
  | 'consent_overview'
  | 'privacy_consent'
  | 'care_space_choice'
  | 'create_care_space'
  | 'child_identity'
  | 'birth_date'
  | 'reference_sex'
  | 'prematurity_question'
  | 'gestational_age'
  | 'allergies'
  | 'guardian_relationship'
  | 'review'
  | 'submitting'
  | 'completed';

export interface OnboardingState {
  currentStep: OnboardingStep;
  isPremature: boolean;
  history: OnboardingStep[];
}

export class OnboardingStateMachine {
  private state: OnboardingState;

  constructor(initialStep: OnboardingStep = 'welcome', isPremature = false) {
    this.state = {
      currentStep: initialStep,
      isPremature,
      history: [initialStep],
    };
  }

  public getStep(): OnboardingStep {
    return this.state.currentStep;
  }

  public getHistory(): OnboardingStep[] {
    return [...this.state.history];
  }

  public isPrematureBranch(): boolean {
    return this.state.isPremature;
  }

  public setPremature(isPremature: boolean): void {
    this.state.isPremature = isPremature;
  }

  public nextStep(): OnboardingStep {
    const nextMap: Record<OnboardingStep, OnboardingStep> = {
      welcome: 'country_of_care',
      country_of_care: 'timezone',
      timezone: 'consent_overview',
      consent_overview: 'privacy_consent',
      privacy_consent: 'care_space_choice',
      care_space_choice: 'create_care_space',
      create_care_space: 'child_identity',
      child_identity: 'birth_date',
      birth_date: 'reference_sex',
      reference_sex: 'prematurity_question',
      prematurity_question: this.state.isPremature ? 'gestational_age' : 'allergies',
      gestational_age: 'allergies',
      allergies: 'guardian_relationship',
      guardian_relationship: 'review',
      review: 'submitting',
      submitting: 'completed',
      completed: 'completed',
    };

    const target = nextMap[this.state.currentStep];
    this.state.currentStep = target;
    this.state.history.push(target);
    return target;
  }

  public previousStep(): OnboardingStep | null {
    if (this.state.history.length <= 1) {
      return null;
    }
    this.state.history.pop();
    const prev = this.state.history[this.state.history.length - 1];
    this.state.currentStep = prev;
    return prev;
  }

  public reset(): void {
    this.state = {
      currentStep: 'welcome',
      isPremature: false,
      history: ['welcome'],
    };
  }
}
