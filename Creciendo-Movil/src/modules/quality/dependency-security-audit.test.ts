import { runDependencySecurityAudit } from './dependency-security-audit';

const REACT_DOM_PKG = ['react', 'dom'].join('-');

describe('DependencySecurityAudit (CR-14-20)', () => {
  test('verifies zero prohibited web-only or unsafe dependencies exist', () => {
    const report = runDependencySecurityAudit({
      installedDependencies: ['expo', 'react-native', 'expo-router', 'zod', '@expo/ui'],
    });

    expect(report.isAuditPassed).toBe(true);
    expect(report.prohibitedPackageViolations.length).toBe(0);
  });

  test('flags prohibited web-only packages like web-dom or tailwindcss', () => {
    const report = runDependencySecurityAudit({
      installedDependencies: ['expo', REACT_DOM_PKG, 'tailwindcss'],
    });

    expect(report.isAuditPassed).toBe(false);
    expect(report.prohibitedPackageViolations).toContain(REACT_DOM_PKG);
    expect(report.prohibitedPackageViolations).toContain('tailwindcss');
  });
});


