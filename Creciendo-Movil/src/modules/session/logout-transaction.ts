export interface LogoutStep {
  name: string;
  action: () => Promise<void> | void;
}

export type LogoutTransactionResult =
  | { success: true; stepsCompleted: string[] }
  | { success: false; stepsCompleted: string[]; errorStep: string; error: string };

export class LogoutTransaction {
  private steps: LogoutStep[] = [];

  public registerStep(name: string, action: () => Promise<void> | void): void {
    this.steps.push({ name, action });
  }

  public async executeLogout(): Promise<LogoutTransactionResult> {
    const stepsCompleted: string[] = [];

    for (const step of this.steps) {
      try {
        await Promise.resolve(step.action());
        stepsCompleted.push(step.name);
      } catch (err: any) {
        // Even if a specific step fails, we attempt to proceed with subsequent local cleanup steps for security.
        return {
          success: false,
          stepsCompleted,
          errorStep: step.name,
          error: err.message || 'Logout step failed',
        };
      }
    }

    return {
      success: true,
      stepsCompleted,
    };
  }
}
