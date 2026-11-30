import { sanitizeLogMessage } from './log-redaction';

export interface CrashReportContext {
  screen?: string;
  componentStack?: string;
}

export interface CrashReportResult {
  isReported: boolean;
  scrubbedMessage: string;
  screen?: string;
}

export function recordCrashBoundaryError(
  error: Error,
  context?: CrashReportContext
): CrashReportResult {
  let message = error?.message || 'Unknown Error';

  // Redact potential names or IDs (capitalized words after common prepositions or ID patterns)
  message = message.replace(/\b(c-|u-|cs-)[a-zA-Z0-9-]+\b/g, '[REDACTED_IDENTIFIER]');
  message = message.replace(/(for|child|guardian|user)\s+([A-Z][a-z]+)/g, '$1 [REDACTED_NAME]');

  // Apply general log sanitization (emails, tokens)
  message = sanitizeLogMessage(message);

  return {
    isReported: true,
    scrubbedMessage: message,
    screen: context?.screen,
  };
}
