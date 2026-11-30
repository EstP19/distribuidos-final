import { recordCrashBoundaryError } from './crash-reporting';

describe('CrashReporting (CR-14-04)', () => {
  test('scrubs stack traces and error messages of PII before reporting', () => {
    const error = new Error('Failed to load child record for Mateo (ID: c-12345)');
    const report = recordCrashBoundaryError(error, {
      screen: '/(app)/dashboard',
      componentStack: 'at ChildView (file:///d:/romer/REN/proyectos/agent-trujillo/Creciendo-Movil/ChildView.tsx:12:3)',
    });

    expect(report.isReported).toBe(true);
    expect(report.scrubbedMessage).not.toContain('Mateo');
    expect(report.scrubbedMessage).not.toContain('c-12345');
    expect(report.scrubbedMessage).toContain('[REDACTED_IDENTIFIER]');
  });
});
