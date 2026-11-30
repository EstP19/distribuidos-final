import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { LengthHeightScreenScreen } from './LengthHeightScreenScreen';

describe('LengthHeightScreenScreen', () => {
  test('renders title and input', async () => {
    const { getByText, getByTestId } = await renderMobile(
      <LengthHeightScreenScreen onContinue={jest.fn()} onBack={jest.fn()} />
    );

    expect(getByText('Registro de Talla / Estatura')).toBeTruthy();
    expect(getByTestId('length-input')).toBeTruthy();
  });

  test('validates invalid length and shows error', async () => {
    const handleContinue = jest.fn();
    const { getByTestId, findByText } = await renderMobile(
      <LengthHeightScreenScreen onContinue={handleContinue} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('length-input'), '5');
    });

    await act(async () => {
      fireEvent.press(getByTestId('continue-btn'));
    });

    expect(handleContinue).not.toHaveBeenCalled();
    const errorText = await findByText('Por favor ingresa una longitud o estatura válida entre 10 y 220 cm.');
    expect(errorText).toBeTruthy();
  });

  test('submits valid length and selected position method', async () => {
    const handleContinue = jest.fn();
    const { getByTestId } = await renderMobile(
      <LengthHeightScreenScreen onContinue={handleContinue} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('length-input'), '75.0');
    });

    await act(async () => {
      fireEvent.press(getByTestId('method-standing-btn'));
    });

    await act(async () => {
      fireEvent.press(getByTestId('continue-btn'));
    });

    expect(handleContinue).toHaveBeenCalledWith('75.0', 'cm', 'STANDING_HEIGHT');
  });

  test('preserves decimal precision and rejects malformed input', async () => {
    const handleContinue = jest.fn();
    const { getByTestId, findByText } = await renderMobile(
      <LengthHeightScreenScreen onContinue={handleContinue} />
    );

    await act(async () => { fireEvent.changeText(getByTestId('length-input'), '75.00'); });
    await act(async () => { fireEvent.press(getByTestId('continue-btn')); });
    expect(handleContinue).toHaveBeenCalledWith('75.00', 'cm', 'RECUMBENT_LENGTH');

    await act(async () => { fireEvent.changeText(getByTestId('length-input'), '75cm'); });
    await act(async () => { fireEvent.press(getByTestId('continue-btn')); });
    expect(handleContinue).toHaveBeenCalledTimes(1);
    expect(await findByText('Por favor ingresa una longitud o estatura válida entre 10 y 220 cm.')).toBeTruthy();
  });

  test('calls onBack when back button is pressed', async () => {
    const handleBack = jest.fn();
    const { getByTestId } = await renderMobile(
      <LengthHeightScreenScreen onContinue={jest.fn()} onBack={handleBack} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('back-btn'));
    });

    expect(handleBack).toHaveBeenCalled();
  });
});
