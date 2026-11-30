export interface AccessibilityAuditParams {
  accessibilityRole?: string;
  accessibilityLabel?: string;
  minWidth?: number;
  minHeight?: number;
}

export interface AccessibilityAuditResult {
  isCompliant: boolean;
  violations: string[];
}

export function auditAccessibilityProps(
  params: AccessibilityAuditParams
): AccessibilityAuditResult {
  const violations: string[] = [];

  const isInteractive =
    params.accessibilityRole === 'button' ||
    params.accessibilityRole === 'link' ||
    params.accessibilityRole === 'tab' ||
    params.accessibilityRole === 'checkbox';

  if (isInteractive) {
    if (!params.accessibilityLabel || params.accessibilityLabel.trim() === '') {
      violations.push('Interactive element missing accessibilityLabel');
    }

    const width = params.minWidth ?? 0;
    const height = params.minHeight ?? 0;

    if (width < 44 || height < 44) {
      violations.push(
        `Touch target dimensions (${width}x${height}) fail 44x44pt minimum requirements`
      );
    }
  }

  return {
    isCompliant: violations.length === 0,
    violations,
  };
}
