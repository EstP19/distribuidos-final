import { auditAccessibilityProps } from './accessibility-automation';

describe('AccessibilityAutomation (CR-14-10)', () => {
  test('passes valid interactive element with 44pt minimum target and accessible label', () => {
    const audit = auditAccessibilityProps({
      accessibilityRole: 'button',
      accessibilityLabel: 'Guardar registro de crecimiento',
      minWidth: 44,
      minHeight: 44,
    });

    expect(audit.isCompliant).toBe(true);
    expect(audit.violations.length).toBe(0);
  });

  test('reports violations for small touch targets and missing labels', () => {
    const audit = auditAccessibilityProps({
      accessibilityRole: 'button',
      minWidth: 30,
      minHeight: 30,
    });

    expect(audit.isCompliant).toBe(false);
    expect(audit.violations).toContain('Touch target dimensions (30x30) fail 44x44pt minimum requirements');
    expect(audit.violations).toContain('Interactive element missing accessibilityLabel');
  });
});
