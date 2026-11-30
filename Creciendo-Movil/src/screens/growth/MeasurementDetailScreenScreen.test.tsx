import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { AnthropometryMeasurement, BackendGrowthSummaryPoint } from '../../modules/growth/growth-contracts';
import { MeasurementDetailScreenScreen } from './MeasurementDetailScreenScreen';

const sampleMeasurement: AnthropometryMeasurement = {
  id: 'm_100',
  childId: 'ch_1',
  careSpaceId: 'cs_1',
  measurementType: 'WEIGHT',
  value: 5.4,
  unit: 'kg',
  measuredAt: '2026-03-01T10:00:00Z',
  source: 'GUARDIAN_OBSERVATION',
  notes: 'Medición de control',
};

const sampleBackendPoint: BackendGrowthSummaryPoint = {
  occurredAt: sampleMeasurement.measuredAt,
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

describe('MeasurementDetailScreenScreen', () => {
  test('renders measurement values and title', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <MeasurementDetailScreenScreen measurement={sampleMeasurement} activeChildName="A" />
    );

    expect(getByText('Peso corporal')).toBeTruthy();
    expect(getByTestId('detail-hero-value')).toBeTruthy();
    expect(getByText('Niño activo: A')).toBeTruthy();
  });

  test('calls onBack when back button is pressed', async () => {
    const handleBack = jest.fn();
    const { getByTestId } = await renderMobile(
      <MeasurementDetailScreenScreen measurement={sampleMeasurement} onBack={handleBack} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('back-btn'));
    });

    expect(handleBack).toHaveBeenCalled();
  });

  test('shows that evaluation is unavailable instead of implying a clinical result', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <MeasurementDetailScreenScreen measurement={sampleMeasurement} />
    );

    expect(getByTestId('evaluation-unavailable')).toBeTruthy();
    expect(getByText('Evaluación de crecimiento no disponible')).toBeTruthy();
  });

  test('renders an exact backend point when clinical evaluation is ready', async () => {
    const { getByTestId } = await renderMobile(
      <MeasurementDetailScreenScreen measurement={sampleMeasurement} growthPoint={sampleBackendPoint} />
    );

    expect(getByTestId('backend-evaluation-card')).toBeTruthy();
    expect(getByTestId('growth-point-zscore').children.join('')).toBe('0.1250');
    expect(getByTestId('growth-point-percentile').children.join('')).toBe('54.9700');
    expect(getByTestId('growth-point-age-basis')).toBeTruthy();
    expect(getByTestId('growth-point-source').children.join('')).toContain('growth.who_2006 2006.1');
  });
});
