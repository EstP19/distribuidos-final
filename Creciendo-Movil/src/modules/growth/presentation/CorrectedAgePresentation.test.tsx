import React from 'react';
import { renderMobile } from '../../../../test/render';
import type { BackendGrowthSummaryPoint } from '../growth-contracts';
import { CorrectedAgePresentation } from './CorrectedAgePresentation';

const readyPoint: BackendGrowthSummaryPoint = {
  occurredAt: '2026-08-30T12:00:00.000Z',
  measurementType: 'weight',
  value: '5.400',
  unit: 'kg',
  indicator: 'weight_for_age',
  ageBasis: 'corrected',
  ageDays: 61,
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

describe('CorrectedAgePresentation', () => {
  test('renders explicit unavailable state without calculating age locally', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <CorrectedAgePresentation activeChildName="A" />
    );

    expect(getByTestId('corrected-age-unavailable')).toBeTruthy();
    expect(getByText('Edad para curvas no disponible')).toBeTruthy();
  });

  test('renders backend age basis and exact days for a corrected-age point', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <CorrectedAgePresentation
        activeChildName="A"
        point={readyPoint}
      />
    );

    expect(getByTestId('corrected-age-ready')).toBeTruthy();
    expect(getByTestId('corrected-age-days').children.join('')).toBe('61 días');
    expect(getByText('Edad corregida (backend)')).toBeTruthy();
    expect(getByText('Niño activo: A')).toBeTruthy();
  });

  test('renders chronological backend basis without presenting corrected age', async () => {
    const chronologicalPoint = { ...readyPoint, ageBasis: 'chronological' as const };
    const { getByText, queryByText } = await renderMobile(
      <CorrectedAgePresentation point={chronologicalPoint} />
    );

    expect(getByText('Edad cronológica (backend)')).toBeTruthy();
    expect(queryByText('Edad corregida (backend)')).toBeNull();
  });
});
