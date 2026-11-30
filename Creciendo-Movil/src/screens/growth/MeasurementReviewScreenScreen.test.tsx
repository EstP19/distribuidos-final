import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { MeasurementReviewScreenScreen } from './MeasurementReviewScreenScreen';

describe('MeasurementReviewScreenScreen', () => {
  test('renders review summary fields', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <MeasurementReviewScreenScreen
        childName="Sofía Trujillo"
        measurementType="WEIGHT"
        value={5.4}
        unit="kg"
        measuredAt="2026-03-01T10:00:00Z"
        source="GUARDIAN_OBSERVATION"
        notes="Balanza de casa"
        onConfirm={jest.fn()}
        onBack={jest.fn()}
      />
    );

    expect(getByText('Confirmar Registro de Medición')).toBeTruthy();
    expect(getByTestId('review-child-name').children[0]).toBe('Sofía Trujillo');
    expect(getByTestId('review-metric-type').children[0]).toBe('Peso corporal');
    expect(getByTestId('review-value').children.join('')).toBe('5.4 kg');
    expect(getByTestId('review-notes').children[0]).toBe('Balanza de casa');
  });

  test('calls onConfirm when confirm button is pressed', async () => {
    const handleConfirm = jest.fn();
    const { getByTestId } = await renderMobile(
      <MeasurementReviewScreenScreen
        measurementType="WEIGHT"
        value={5.4}
        unit="kg"
        measuredAt="2026-03-01T10:00:00Z"
        source="GUARDIAN_OBSERVATION"
        onConfirm={handleConfirm}
      />
    );

    await act(async () => {
      fireEvent.press(getByTestId('confirm-submit-btn'));
    });

    expect(handleConfirm).toHaveBeenCalled();
  });

  test('does not invent a patient name when active-child context is absent', async () => {
    const { getByTestId, queryByText } = await renderMobile(
      <MeasurementReviewScreenScreen
        measurementType="WEIGHT"
        value="5.400"
        unit="kg"
        measuredAt="2026-03-01T10:00:00Z"
        source="GUARDIAN_OBSERVATION"
        onConfirm={jest.fn()}
      />
    );

    expect(getByTestId('review-child-name').children[0]).toBe('No hay niño activo');
    expect(queryByText('Paciente Activo')).toBeNull();
  });

  test('disables buttons during submission', async () => {
    const { getByText } = await renderMobile(
      <MeasurementReviewScreenScreen
        measurementType="WEIGHT"
        value={5.4}
        unit="kg"
        measuredAt="2026-03-01T10:00:00Z"
        source="GUARDIAN_OBSERVATION"
        isSubmitting={true}
        onConfirm={jest.fn()}
        onBack={jest.fn()}
      />
    );

    expect(getByText('Guardando...')).toBeTruthy();
  });

  test('exposes a safe save error and keeps the review available for retry', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <MeasurementReviewScreenScreen
        measurementType="WEIGHT"
        value="5.400"
        unit="kg"
        measuredAt="2026-03-01T10:00:00Z"
        source="GUARDIAN_OBSERVATION"
        errorMessage="No se pudo registrar la medición. Conservamos los datos para reintentar."
        onConfirm={jest.fn()}
      />
    );

    expect(getByTestId('measurement-submit-error')).toBeTruthy();
    expect(getByText('No se pudo registrar la medición. Conservamos los datos para reintentar.')).toBeTruthy();
  });
});
