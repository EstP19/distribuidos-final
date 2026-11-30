import React from 'react';
import { renderMobile } from '../../../../test/render';
import type { BackendGrowthSummaryPoint } from '../growth-contracts';
import { PercentileZscoreSummary } from './PercentileZscoreSummary';

const samplePoint: BackendGrowthSummaryPoint = {
  occurredAt: '2026-08-30T12:00:00.000Z',
  measurementType: 'weight',
  value: '5.400',
  unit: 'kg',
  indicator: 'weight_for_age',
  ageBasis: 'chronological',
  ageDays: 180,
  status: 'calculated',
  zScore: '0.1250',
  percentile: '54.9700',
  interpretation: 'within_expected',
  warnings: [],
  provenance: {
    standardKey: 'growth.who_2006',
    standardVersion: '2006.1',
    referenceCode: 'WHO_CHILD_GROWTH',
    citationHandle: 'citation:v1:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  },
};

describe('PercentileZscoreSummary', () => {
  test('renders exact backend percentile, zscore, status, and provenance', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <PercentileZscoreSummary activeChildName="A" point={samplePoint} />
    );

    expect(getByTestId('percentile-zscore-summary')).toBeTruthy();
    expect(getByTestId('percentile-badge-text').children.join('')).toBe('54.9700');
    expect(getByTestId('zscore-val-text').children.join('')).toBe('0.1250');
    expect(getByTestId('category-badge-text').children[0]).toBe('Dentro del intervalo esperado');
    expect(getByText('growth.who_2006 2006.1')).toBeTruthy();
    expect(getByText('Niño activo: A')).toBeTruthy();
  });

  test('renders an explicit unavailable state when the backend has no approved package', async () => {
    const { getByTestId, getByText } = await renderMobile(<PercentileZscoreSummary />);

    expect(getByTestId('percentile-zscore-summary-unavailable')).toBeTruthy();
    expect(getByText('Evaluación de crecimiento no disponible')).toBeTruthy();
  });

  test('labels DEV_ONLY results as local test data', async () => {
    const point: BackendGrowthSummaryPoint = {
      ...samplePoint,
      provenance: { ...samplePoint.provenance, referenceCode: 'DEV_ONLY_WHO_2006' },
    };
    const { getByTestId, getByText } = await renderMobile(<PercentileZscoreSummary point={point} />);

    expect(getByTestId('growth-dev-only-badge')).toBeTruthy();
    expect(getByText('Entorno local DEV_ONLY')).toBeTruthy();
  });
});
