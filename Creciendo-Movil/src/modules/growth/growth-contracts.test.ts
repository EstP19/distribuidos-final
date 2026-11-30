import {
  parseAnthropometryMeasurement,
  parseBackendGrowthSummaryResponse,
  parseGrowthEvaluationResult,
} from './growth-contracts';

describe('GrowthContracts', () => {
  test('accepts optional server age metadata and rejects malformed or duplicate coordinates', () => {
    const chart = { currentAgeCompletedMonths: 7, observations: [{ measurementId: '00000000-0000-4000-8000-000000000001', ageMonths: 7.25, ageBasis: 'chronological' }], copy: { summaryTitle: 'Fixture', withinExpected: 'Fixture', reviewRequired: 'Fixture', unavailable: 'Fixture', disclaimer: 'Fixture' } };
    const raw = { version: 'creciendo.growth-summary.v1', requestId: 'fixture', status: 'ready', code: null, points: [], chart };
    const result = parseBackendGrowthSummaryResponse(raw);
    expect(result?.status === 'ready' && result.chart?.observations[0].ageMonths).toBe(7.25);
    expect(parseBackendGrowthSummaryResponse({ ...raw, chart: { ...chart, observations: [...chart.observations, ...chart.observations] } })).toBeNull();
    expect(parseBackendGrowthSummaryResponse({ ...raw, chart: { ...chart, observations: [{ ...chart.observations[0], ageMonths: Number.NaN }] } })).toBeNull();
    expect(parseBackendGrowthSummaryResponse({ ...raw, chart: { ...chart, currentAgeCompletedMonths: -1 } })).toBeNull();
    expect(parseBackendGrowthSummaryResponse({ ...raw, chart: { ...chart, copy: { ...chart.copy, reviewRequired: '' } } })).toBeNull();
  });
  test('parses valid anthropometry measurement', () => {
    const raw = {
      id: 'm_100',
      childId: 'ch_1',
      careSpaceId: 'cs_1',
      measurementType: 'WEIGHT',
      value: 5.4,
      unit: 'kg',
      measuredAt: '2026-03-01T10:00:00Z',
      source: 'GUARDIAN_OBSERVATION',
    };

    const parsed = parseAnthropometryMeasurement(raw);
    expect(parsed).not.toBeNull();
    expect(parsed?.id).toBe('m_100');
    expect(parsed?.value).toBe(5.4);
    expect(parsed?.unit).toBe('kg');
  });

  test('returns null for invalid measurement data', () => {
    expect(parseAnthropometryMeasurement(null)).toBeNull();
    expect(parseAnthropometryMeasurement({})).toBeNull();
    expect(parseAnthropometryMeasurement({ id: 'm_1' })).toBeNull();
  });

  test('parses valid growth evaluation result', () => {
    const raw = {
      measurementId: 'm_100',
      childId: 'ch_1',
      measurementType: 'WEIGHT',
      value: 5.4,
      unit: 'kg',
      ageInfo: {
        chronologicalAgeMonths: 2.5,
        isPremature: false,
      },
      standard: 'WHO_2006',
      zScore: 0.15,
      percentile: 56,
      categoryLabel: 'Peso adecuado para la edad',
      isExtremeValue: false,
      evaluatedAt: '2026-03-01T10:05:00Z',
    };

    const parsed = parseGrowthEvaluationResult(raw);
    expect(parsed).not.toBeNull();
    expect(parsed?.zScore).toBe(0.15);
    expect(parsed?.percentile).toBe(56);
    expect(parsed?.categoryLabel).toBe('Peso adecuado para la edad');
  });

  test('returns null for invalid evaluation data', () => {
    expect(parseGrowthEvaluationResult(null)).toBeNull();
    expect(parseGrowthEvaluationResult({ measurementId: 'm_1' })).toBeNull();
  });

  test('preserves backend decimal lexemes, including negative Z-scores', () => {
    const parsed = parseBackendGrowthSummaryResponse({
      version: 'creciendo.growth-summary.v1',
      requestId: 'req-growth-1',
      status: 'ready',
      code: null,
      points: [{
        occurredAt: '2026-03-01T12:00:00.000Z',
        measurementType: 'weight',
        value: '4.800',
        unit: 'kg',
        indicator: 'weight_for_age',
        ageBasis: 'chronological',
        ageDays: 365,
        status: 'calculated',
        zScore: '-1.25',
        percentile: '10.50',
        interpretation: 'review_required',
        warnings: [],
        provenance: {
          standardKey: 'WHO_2006',
          standardVersion: '1.0.0',
          referenceCode: 'WHO-GROWTH-0-5',
          citationHandle: `citation:v1:${'a'.repeat(64)}`,
        },
      }],
    });

    expect(parsed).not.toBeNull();
    expect(parsed?.status).toBe('ready');
    if (parsed?.status === 'ready') {
      expect(parsed.points[0]).toMatchObject({ value: '4.800', zScore: '-1.25', percentile: '10.50' });
    }
  });

  test('rejects an impossible calendar date at the transport boundary', () => {
    const parsed = parseBackendGrowthSummaryResponse({
      version: 'creciendo.growth-summary.v1',
      requestId: 'req-growth-invalid-date',
      status: 'ready',
      code: null,
      points: [{
        occurredAt: '2026-02-30T12:00:00.000Z',
        measurementType: 'weight',
        value: '4.800',
        unit: 'kg',
        indicator: 'weight_for_age',
        ageBasis: 'chronological',
        ageDays: 365,
        status: 'calculated',
        zScore: '-1.25',
        percentile: '10.50',
        interpretation: 'review_required',
        warnings: [],
        provenance: {
          standardKey: 'WHO_2006',
          standardVersion: '1.0.0',
          referenceCode: 'WHO-GROWTH-0-5',
          citationHandle: `citation:v1:${'a'.repeat(64)}`,
        },
      }],
    });

    expect(parsed).toBeNull();
  });

  test('accepts an explicit unavailable summary without inventing points', () => {
    expect(parseBackendGrowthSummaryResponse({
      version: 'creciendo.growth-summary.v1',
      requestId: 'req-growth-unavailable',
      status: 'unavailable',
      code: 'RULE_UNAVAILABLE',
      points: [],
    })).toEqual({
      version: 'creciendo.growth-summary.v1',
      requestId: 'req-growth-unavailable',
      status: 'unavailable',
      code: 'RULE_UNAVAILABLE',
      points: [],
    });
  });

  test('rejects unknown summary versions and inconsistent clinical fields', () => {
    const basePoint = {
      occurredAt: '2026-03-01T12:00:00.000Z',
      measurementType: 'weight',
      value: '4.800',
      unit: 'kg',
      indicator: 'weight_for_age',
      ageBasis: 'chronological',
      ageDays: 365,
      status: 'rule_unavailable',
      zScore: '0.25',
      percentile: '60.00',
      interpretation: 'unavailable',
      warnings: [],
      provenance: {
        standardKey: 'WHO_2006',
        standardVersion: '1.0.0',
        referenceCode: 'WHO-GROWTH-0-5',
        citationHandle: `citation:v1:${'a'.repeat(64)}`,
      },
    };

    expect(parseBackendGrowthSummaryResponse({
      version: 'creciendo.growth-summary.v0',
      requestId: 'req-growth-unknown',
      status: 'ready',
      code: null,
      points: [],
    })).toBeNull();
    expect(parseBackendGrowthSummaryResponse({
      version: 'creciendo.growth-summary.v1',
      requestId: 'req-growth-inconsistent',
      status: 'ready',
      code: null,
      points: [basePoint],
    })).toBeNull();
  });
});
