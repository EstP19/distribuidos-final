import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { UnifiedMeasurementScreen } from './UnifiedMeasurementScreen';

describe('UnifiedMeasurementScreen', () => {
  test('renders title, child name, and input cards', async () => {
    const { getByText, getByTestId } = await renderMobile(
      <UnifiedMeasurementScreen childName="Esteban" onBack={jest.fn()} onSubmit={jest.fn()} />
    );

    expect(getByText('Control de Crecimiento')).toBeTruthy();
    expect(getByText('Registro integral para Esteban')).toBeTruthy();
    expect(getByTestId('input-weight')).toBeTruthy();
    expect(getByTestId('input-height')).toBeTruthy();
    expect(getByTestId('input-head')).toBeTruthy();
  });

  test('validates that at least one measurement is entered', async () => {
    const handleSubmit = jest.fn();
    const { getByTestId, findByText } = await renderMobile(
      <UnifiedMeasurementScreen childName="Esteban" onBack={jest.fn()} onSubmit={handleSubmit} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('submit-unified-measurements-btn'));
    });

    expect(handleSubmit).not.toHaveBeenCalled();
    const err = await findByText('Por favor ingresa al menos una medición (peso, talla o perímetro cefálico).');
    expect(err).toBeTruthy();
  });

  test('submits valid weight, height and head measurements', async () => {
    const handleSubmit = jest.fn();
    const { getByTestId } = await renderMobile(
      <UnifiedMeasurementScreen childName="Esteban" onBack={jest.fn()} onSubmit={handleSubmit} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('input-weight'), '10.5');
    });

    await act(async () => {
      fireEvent.changeText(getByTestId('input-height'), '78.5');
    });

    await act(async () => {
      fireEvent.changeText(getByTestId('input-head'), '46.0');
    });

    await act(async () => {
      fireEvent.press(getByTestId('submit-unified-measurements-btn'));
    });

    expect(handleSubmit).toHaveBeenCalledTimes(1);
    expect(handleSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        weight: { value: '10.5', unit: 'kg' },
        height: expect.objectContaining({ value: '78.5', unit: 'cm' }),
        headCircumference: { value: '46.0', unit: 'cm' },
      })
    );
  });

  test('calls onBack when back button is pressed', async () => {
    const handleBack = jest.fn();
    const { getByTestId } = await renderMobile(
      <UnifiedMeasurementScreen childName="Esteban" onBack={handleBack} onSubmit={jest.fn()} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('unified-back-btn'));
    });

    expect(handleBack).toHaveBeenCalledTimes(1);
  });
});
