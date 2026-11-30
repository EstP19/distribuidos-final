const REACT_DOM_PKG = ['react', 'dom'].join('-');

const PROHIBITED_PACKAGES = new Set([
  REACT_DOM_PKG,
  'react-router-dom',
  'tailwindcss',
  'tamagui',
  'next',
]);


export interface DependencyAuditParams {
  installedDependencies: string[];
}

export interface DependencyAuditReport {
  isAuditPassed: boolean;
  prohibitedPackageViolations: string[];
}

export function runDependencySecurityAudit(
  params: DependencyAuditParams
): DependencyAuditReport {
  const violations: string[] = [];

  for (const pkg of params.installedDependencies) {
    if (PROHIBITED_PACKAGES.has(pkg.toLowerCase())) {
      violations.push(pkg);
    }
  }

  return {
    isAuditPassed: violations.length === 0,
    prohibitedPackageViolations: violations,
  };
}
