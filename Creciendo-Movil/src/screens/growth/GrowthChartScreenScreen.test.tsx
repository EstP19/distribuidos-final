import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { GrowthChartScreenScreen } from './GrowthChartScreenScreen';
import type { BackendGrowthSummaryPoint } from '../../modules/growth/growth-contracts';

const readyPoint: BackendGrowthSummaryPoint = {
  occurredAt: '2026-08-30T12:00:00.000Z',
  measurementType: 'weight',
  value: '5.400',
  unit: 'kg',
  indicator: 'weight_for_age',
  ageBasis: 'chronological',
  ageDays: 240,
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

describe('GrowthChartScreenScreen', () => {
  test('renders chart screen title and switches metric tabs', async () => {
    const { getByTestId } = await renderMobile(<GrowthChartScreenScreen />);

    expect(getByTestId('growth-chart-screen-title')).toBeTruthy();
    expect(getByTestId('metric-tab-bar')).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('tab-length-height'));
    });

    expect(getByTestId('chart-metric-title')).toBeTruthy();
  });

  test('shows loading failure separately from the unavailable clinical package', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <GrowthChartScreenScreen loadError="Verifica tu conexión e inténtalo de nuevo." />
    );

    expect(getByTestId('growth-chart-load-error')).toBeTruthy();
    expect(getByText('Verifica tu conexión e inténtalo de nuevo.')).toBeTruthy();
    expect(getByTestId('growth-chart-unavailable')).toBeTruthy();
  });

  test('renders backend-authorized points without recalculating them', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <GrowthChartScreenScreen activeChildName="A" measurements={[{ id: 'confirmed', childId: 'test-child', careSpaceId: 'test-space', measurementType: 'WEIGHT', value: readyPoint.value, unit: 'kg', measuredAt: readyPoint.occurredAt, source: 'GUARDIAN_OBSERVATION' }]} growthPoints={[readyPoint]} summaryStatus="ready" />
    );

    expect(getByTestId('growth-chart-ready')).toBeTruthy();
    expect(getByText('Niño activo: A')).toBeTruthy();
    expect(getByText('Puntaje Z: 0.1250')).toBeTruthy();
    expect(getByText('Percentil: 54.9700')).toBeTruthy();
    expect(getByText('Fuente: growth.who_2006 2006.1')).toBeTruthy();
  });

});
