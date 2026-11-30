import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { WeightScreenScreen } from './WeightScreenScreen';

describe('WeightScreenScreen', () => {
  test('renders input and title', async () => {
    const { getByText, getByTestId } = await renderMobile(
      <WeightScreenScreen onContinue={jest.fn()} onBack={jest.fn()} />
    );

    expect(getByText('Registro de Peso')).toBeTruthy();
    expect(getByTestId('weight-input')).toBeTruthy();
  });

  test('validates invalid weight and displays error', async () => {
    const handleContinue = jest.fn();
    const { getByTestId, findByText } = await renderMobile(
      <WeightScreenScreen onContinue={handleContinue} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('weight-input'), '-2');
    });

    await act(async () => {
      fireEvent.press(getByTestId('continue-btn'));
    });

    expect(handleContinue).not.toHaveBeenCalled();
    const errorText = await findByText('Por favor ingresa un peso válido entre 0.1 y 150 kg.');
    expect(errorText).toBeTruthy();
  });

  test('submits valid weight with selected unit', async () => {
    const handleContinue = jest.fn();
    const { getByTestId } = await renderMobile(
      <WeightScreenScreen onContinue={handleContinue} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('weight-input'), '4.8');
    });

    await act(async () => {
      fireEvent.press(getByTestId('unit-g-btn'));
    });

    await act(async () => {
      fireEvent.press(getByTestId('continue-btn'));
    });

    expect(handleContinue).toHaveBeenCalledWith('4.8', 'g');
  });

  test('preserves the decimal lexeme and rejects trailing text', async () => {
    const handleContinue = jest.fn();
    const { getByTestId, findByText } = await renderMobile(
      <WeightScreenScreen onContinue={handleContinue} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('weight-input'), '4.800');
    });
    await act(async () => {
      fireEvent.press(getByTestId('continue-btn'));
    });
    expect(handleContinue).toHaveBeenCalledWith('4.800', 'kg');

    await act(async () => {
      fireEvent.changeText(getByTestId('weight-input'), '4.8kg');
    });
    await act(async () => {
      fireEvent.press(getByTestId('continue-btn'));
    });
    expect(handleContinue).toHaveBeenCalledTimes(1);
    expect(await findByText('Por favor ingresa un peso válido entre 0.1 y 150 kg.')).toBeTruthy();
  });

  test('accepts a normal pediatric weight entered in grams', async () => {
    const handleContinue = jest.fn();
    const { getByTestId } = await renderMobile(
      <WeightScreenScreen onContinue={handleContinue} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('weight-input'), '4000');
    });
    await act(async () => {
      fireEvent.press(getByTestId('unit-g-btn'));
    });
    await act(async () => {
      fireEvent.press(getByTestId('continue-btn'));
    });

    expect(handleContinue).toHaveBeenCalledWith('4000', 'g');
  });

  test('calls onBack when back button is pressed', async () => {
    const handleBack = jest.fn();
    const { getByTestId } = await renderMobile(
      <WeightScreenScreen onContinue={jest.fn()} onBack={handleBack} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('back-btn'));
    });

    expect(handleBack).toHaveBeenCalled();
  });
});
