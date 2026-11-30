export interface AnalyticsEventParams {
  eventName: string;
  category: 'NAVIGATION' | 'INTERACTION' | 'SYSTEM' | 'PERFORMANCE';
  route?: string;
  durationMs?: number;
  rawPayload?: Record<string, any>;
}

export interface AnalyticsEventResult {
  isValid: boolean;
  eventName: string;
  category: string;
  sanitizedPayload: Record<string, any>;
}

const ALLOWED_ANALYTICS_KEYS = new Set([
  'route',
  'durationms',
  'statuscode',
  'appversion',
  'platform',
  'category',
  'screenname',
]);

export function trackAnalyticsEvent(params: AnalyticsEventParams): AnalyticsEventResult {
  const sanitized: Record<string, any> = {};

  if (params.route) sanitized.route = params.route;
  if (params.durationMs !== undefined) sanitized.durationMs = params.durationMs;

  if (params.rawPayload && typeof params.rawPayload === 'object') {
    for (const [key, value] of Object.entries(params.rawPayload)) {
      if (ALLOWED_ANALYTICS_KEYS.has(key.toLowerCase())) {
        sanitized[key] = value;
      }
    }
  }

  return {
    isValid: true,
    eventName: params.eventName,
    category: params.category,
    sanitizedPayload: sanitized,
  };
}
