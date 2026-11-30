import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { DoseRouteScreenScreen } from './DoseRouteScreenScreen';

describe('DoseRouteScreenScreen', () => {
  test('validates invalid quantity and displays error message', async () => {
    const onContinue = jest.fn();
    const { getByTestId, findByText } = await renderMobile(
      <DoseRouteScreenScreen onContinue={onContinue} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('quantity-input'), '-5');
    });

    await act(async () => {
      fireEvent.press(getByTestId('continue-btn'));
    });

    expect(onContinue).not.toHaveBeenCalled();
    const err = await findByText(/Por favor ingrese una cantidad numérica mayor a cero/);
    expect(err).toBeTruthy();
  });

  test('submits valid quantity, unit, and selected route', async () => {
    const onContinue = jest.fn();
    const onBack = jest.fn();

    const { getByTestId } = await renderMobile(
      <DoseRouteScreenScreen onContinue={onContinue} onBack={onBack} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('quantity-input'), '7.5');
    });

    await act(async () => {
      fireEvent.changeText(getByTestId('unit-input'), 'ml');
    });

    await act(async () => {
      fireEvent.press(getByTestId('route-option-ORAL'));
    });

    await act(async () => {
      fireEvent.press(getByTestId('continue-btn'));
    });

    expect(onContinue).toHaveBeenCalledWith(7.5, 'ml', 'ORAL');

    await act(async () => {
      fireEvent.press(getByTestId('back-btn'));
    });
    expect(onBack).toHaveBeenCalled();
  });
});
