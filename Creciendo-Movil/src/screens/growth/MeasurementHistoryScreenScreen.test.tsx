import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { AnthropometryMeasurement } from '../../modules/growth/growth-contracts';
import { MeasurementHistoryScreenScreen } from './MeasurementHistoryScreenScreen';

const sampleMeasurements: AnthropometryMeasurement[] = [
  {
    id: 'm_1',
    childId: 'ch_1',
    careSpaceId: 'cs_1',
    measurementType: 'WEIGHT',
    value: 5.4,
    unit: 'kg',
    measuredAt: '2026-03-01T10:00:00Z',
    source: 'GUARDIAN_OBSERVATION',
  },
  {
    id: 'm_2',
    childId: 'ch_1',
    careSpaceId: 'cs_1',
    measurementType: 'LENGTH_HEIGHT',
    value: 58.5,
    unit: 'cm',
    measuredAt: '2026-03-01T10:05:00Z',
    source: 'GUARDIAN_OBSERVATION',
  },
];

describe('MeasurementHistoryScreenScreen', () => {
  test('renders history title, filters, and list items', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <MeasurementHistoryScreenScreen measurements={sampleMeasurements} />
    );

    expect(getByText('Historial de Crecimiento')).toBeTruthy();
    expect(getByTestId('measurement-item-m_1')).toBeTruthy();
    expect(getByTestId('measurement-item-m_2')).toBeTruthy();
  });

  test('renders empty state when measurements list is empty', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <MeasurementHistoryScreenScreen measurements={[]} />
    );

    expect(getByTestId('history-empty-state')).toBeTruthy();
    expect(getByText('No hay registros de medición para este filtro.')).toBeTruthy();
  });

  test('renders a retryable load error instead of an empty history', async () => {
    const onRetry = jest.fn();
    const { getByTestId, getByText } = await renderMobile(
      <MeasurementHistoryScreenScreen
        measurements={[]}
        loadError="No se pudo cargar el historial. Verifica tu conexión e inténtalo de nuevo."
        onRetry={onRetry}
      />
    );

    expect(getByTestId('history-error-state')).toBeTruthy();
    expect(getByText('No se pudo cargar el historial. Verifica tu conexión e inténtalo de nuevo.')).toBeTruthy();
    await act(async () => {
      fireEvent.press(getByTestId('history-retry-btn'));
    });
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test('calls onNewMeasurement when new measurement button is pressed', async () => {
    const handleNew = jest.fn();
    const { getByTestId } = await renderMobile(
      <MeasurementHistoryScreenScreen measurements={sampleMeasurements} onNewMeasurement={handleNew} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('new-measurement-btn'));
    });

    expect(handleNew).toHaveBeenCalled();
  });

  test('calls onViewCharts when growth charts button is pressed', async () => {
    const handleCharts = jest.fn();
    const { getByTestId } = await renderMobile(
      <MeasurementHistoryScreenScreen measurements={sampleMeasurements} onViewCharts={handleCharts} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('view-charts-btn'));
    });

    expect(handleCharts).toHaveBeenCalled();
  });

  test('filters list by metric type filter press', async () => {
    const handleFilter = jest.fn();
    const { getByTestId } = await renderMobile(
      <MeasurementHistoryScreenScreen measurements={sampleMeasurements} onSelectFilter={handleFilter} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('filter-weight-btn'));
    });

    expect(handleFilter).toHaveBeenCalledWith('WEIGHT');
  });
});
