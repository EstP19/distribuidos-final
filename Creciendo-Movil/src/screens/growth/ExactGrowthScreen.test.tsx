import { AppAlert } from '@/ui/app-dialog-store';
import React from 'react';
import { fireEvent, act } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { ExactGrowthScreen } from './ExactGrowthScreen';
import { AnthropometryMeasurement } from '../../modules/growth/growth-contracts';

jest.setTimeout(30_000);

jest.mock('@react-native-community/datetimepicker', () => {
  const React = require('react');
  const { View } = require('react-native');
  return function MockDateTimePicker(props: any) {
    return React.createElement(View, { testID: 'mock-datetimepicker', ...props });
  };
});

const sampleDbMeasurements: AnthropometryMeasurement[] = [
  {
    id: 'm1',
    childId: 'ch1',
    careSpaceId: 'cs1',
    measurementType: 'WEIGHT',
    value: 3.4,
    unit: 'kg',
    measuredAt: '2026-02-19T12:00:00Z',
    source: 'CLINICIAN_ENTRY',
  },
  {
    id: 'm2',
    childId: 'ch1',
    careSpaceId: 'cs1',
    measurementType: 'WEIGHT',
    value: 7.1,
    unit: 'kg',
    measuredAt: '2026-08-20T12:00:00Z',
    source: 'CLINICIAN_ENTRY',
  },
  {
    id: 'm3',
    childId: 'ch1',
    careSpaceId: 'cs1',
    measurementType: 'LENGTH_HEIGHT',
    value: 66,
    unit: 'cm',
    measuredAt: '2026-08-20T12:00:00Z',
    source: 'CLINICIAN_ENTRY',
  },
];

describe('ExactGrowthScreen', () => {
  test('shows server age and keeps the selected metric and visible record filter together', async () => {
    const screen = await renderMobile(<ExactGrowthScreen childName="Fixture" measurements={sampleDbMeasurements} summary={{ status: 'ready', points: [], chart: { currentAgeCompletedMonths: 7, observations: [], copy: { summaryTitle: 'Fixture', withinExpected: 'Fixture', reviewRequired: 'Fixture', unavailable: 'Fixture', disclaimer: 'Fixture' } } }} />);
    expect(screen.getByText('Fixture · 7 meses')).toBeTruthy();
    await fireEvent.press(screen.getByRole('tab', { name: 'Talla' }));
    expect(screen.getByRole('tab', { name: 'Talla' }).props.accessibilityState.selected).toBe(true);
    expect(screen.getByText('Talla / longitud para la edad')).toBeTruthy();
    expect(screen.getByText('Registros (1)')).toBeTruthy();
    expect(screen.queryByText('7.1 kg')).toBeNull();
    expect(screen.getByText('66 cm')).toBeTruthy();
  });
  test('shows a native save error and preserves the entered measurement', async () => {
    const alert = jest.spyOn(AppAlert, 'alert').mockImplementation(() => {});
    const info = jest.spyOn(console, 'info').mockImplementation(() => {});
    try {
      const onSave = jest.fn().mockRejectedValue(Object.assign(new Error('INVALID_VALUE'), { code: 'INVALID_VALUE' }));
      const result = await renderMobile(<ExactGrowthScreen onSaveMeasurement={onSave} />);
      await fireEvent.press(result.getByTestId('btn-new-record'));
      await fireEvent.changeText(result.getByTestId('input-weight'), '7,125');
      await fireEvent.press(result.getByTestId('btn-save-measurement'));
      expect(alert).toHaveBeenCalledWith('No se pudo guardar la medición', 'Revisa el formato de las mediciones. Los datos siguen en el formulario para que puedas corregirlos.');
      expect(result.getByTestId('input-weight').props.value).toBe('7,125');
    } finally {
      alert.mockRestore();
      info.mockRestore();
    }
  });

  test('offers a retry and does not label a failed load as an empty history', async () => {
    const onRetry = jest.fn();
    const { getByTestId, getByText, queryByText } = await renderMobile(
      <ExactGrowthScreen loadError="UNAUTHORIZED" measurements={[]} onRetry={onRetry} />
    );

    expect(getByText('No se pudo verificar tu sesión para cargar las mediciones.')).toBeTruthy();
    expect(queryByText('No hay mediciones registradas')).toBeNull();
    await fireEvent.press(getByTestId('retry-growth-load'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test('renders empty state when no measurements exist in DB', async () => {
    const { getByText } = await renderMobile(
      <ExactGrowthScreen childName="Martina" childAgeLabel="6 meses" measurements={[]} />
    );

    expect(getByText('Crecimiento')).toBeTruthy();
    expect(getByText('Martina · 6 meses')).toBeTruthy();
    expect(getByText('Usa el botón + arriba a la derecha para registrar el peso, talla y perímetro cefálico.')).toBeTruthy();
    expect(getByText('No hay mediciones registradas')).toBeTruthy();
  });

  test('renders stored measurements without inventing a percentile when the backend summary is unavailable', async () => {
    const { getByText, queryByText, getByTestId } = await renderMobile(
      <ExactGrowthScreen
        childName="Martina"
        childAgeLabel="6 meses"
        measurements={sampleDbMeasurements}
      />
    );

    expect(getByTestId('growth-chart-unavailable')).toBeTruthy();
    expect(queryByText(/Percentil:/)).toBeNull();
    expect(queryByText(/Ha aumentado/)).toBeNull();
    expect(getByText('7.1 kg')).toBeTruthy();
    expect(getByText('66 cm')).toBeTruthy();
  });

  test('switches to new measurement form, enters real values and triggers onSaveMeasurement', async () => {
    const onSave = jest.fn().mockResolvedValue(undefined);
    const { getByTestId, getByText } = await renderMobile(
      <ExactGrowthScreen
        childName="Martina"
        childAgeLabel="6 meses"
        onSaveMeasurement={onSave}
      />
    );

    // Open new measurement form
    await act(async () => {
      fireEvent.press(getByTestId('btn-new-record'));
    });

    expect(getByText('Nuevo registro')).toBeTruthy();
    expect(getByText('Fecha de la medición *')).toBeTruthy();

    // Enter real values in clean inputs
    await act(async () => {
      fireEvent.changeText(getByTestId('input-weight'), '7.5');
    });

    await act(async () => {
      fireEvent.changeText(getByTestId('input-height'), '68.0');
    });

    // Submit
    await act(async () => {
      fireEvent.press(getByTestId('btn-save-measurement'));
    });

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        weight: 7.5,
        height: 68.0,
      })
    );
  });
});
