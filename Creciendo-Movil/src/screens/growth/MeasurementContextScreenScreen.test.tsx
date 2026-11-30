import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { MeasurementContextScreenScreen } from './MeasurementContextScreenScreen';

describe('MeasurementContextScreenScreen', () => {
  test('renders title and inputs', async () => {
    const { getByText, getByTestId } = await renderMobile(
      <MeasurementContextScreenScreen onContinue={jest.fn()} onBack={jest.fn()} />
    );

    expect(getByText('Contexto y Fecha de Medición')).toBeTruthy();
    expect(getByTestId('measured-at-input')).toBeTruthy();
    expect(getByTestId('notes-input')).toBeTruthy();
  });

  test('validates date format and shows error', async () => {
    const handleContinue = jest.fn();
    const { getByTestId, findByText } = await renderMobile(
      <MeasurementContextScreenScreen initialMeasuredAt="invalid-date" onContinue={handleContinue} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('continue-btn'));
    });

    expect(handleContinue).not.toHaveBeenCalled();
    const errorText = await findByText('Formato de fecha inválido (AAAA-MM-DD)');
    expect(errorText).toBeTruthy();
  });

  test('submits valid context with source and notes', async () => {
    const handleContinue = jest.fn();
    const { getByTestId } = await renderMobile(
      <MeasurementContextScreenScreen initialMeasuredAt="2026-03-01" onContinue={handleContinue} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('measured-at-input'), '2026-03-01');
    });

    await act(async () => {
      fireEvent.press(getByTestId('source-clinician-btn'));
    });

    await act(async () => {
      fireEvent.changeText(getByTestId('notes-input'), 'Control pediátrico mensual');
    });

    await act(async () => {
      fireEvent.press(getByTestId('continue-btn'));
    });

    expect(handleContinue).toHaveBeenCalledWith(
      expect.objectContaining({
        measuredAt: '2026-03-01T12:00:00.000Z',
        source: 'CLINICIAN_ENTRY',
        notes: 'Control pediátrico mensual',
      })
    );
  });

  test('allows a device-import source without changing the observation boundary', async () => {
    const handleContinue = jest.fn();
    const { getByTestId } = await renderMobile(
      <MeasurementContextScreenScreen initialMeasuredAt="2026-03-01" onContinue={handleContinue} />
    );

    await act(async () => { fireEvent.press(getByTestId('source-device-btn')); });
    await act(async () => { fireEvent.press(getByTestId('continue-btn')); });

    expect(handleContinue).toHaveBeenCalledWith(expect.objectContaining({ source: 'DEVICE_SYNC' }));
  });

  test('uses a native date selector instead of a free-form date input', async () => {
    const { getByTestId } = await renderMobile(<MeasurementContextScreenScreen onContinue={jest.fn()} />);

    expect(getByTestId('measured-at-input').props.accessibilityRole).toBe('button');
  });

  test('calls onBack when back button is pressed', async () => {
    const handleBack = jest.fn();
    const { getByTestId } = await renderMobile(
      <MeasurementContextScreenScreen onContinue={jest.fn()} onBack={handleBack} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('back-btn'));
    });

    expect(handleBack).toHaveBeenCalled();
  });
});
