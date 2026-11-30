import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { HeadCircumferenceScreenScreen } from './HeadCircumferenceScreenScreen';

describe('HeadCircumferenceScreenScreen', () => {
  test('renders title and input', async () => {
    const { getByText, getByTestId } = await renderMobile(
      <HeadCircumferenceScreenScreen onContinue={jest.fn()} onBack={jest.fn()} />
    );

    expect(getByText('Registro de Perímetro Cefálico')).toBeTruthy();
    expect(getByTestId('head-input')).toBeTruthy();
  });

  test('validates invalid head circumference and shows error', async () => {
    const handleContinue = jest.fn();
    const { getByTestId, findByText } = await renderMobile(
      <HeadCircumferenceScreenScreen onContinue={handleContinue} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('head-input'), '5');
    });

    await act(async () => {
      fireEvent.press(getByTestId('continue-btn'));
    });

    expect(handleContinue).not.toHaveBeenCalled();
    const errorText = await findByText('Por favor ingresa un perímetro cefálico válido entre 15 y 70 cm.');
    expect(errorText).toBeTruthy();
  });

  test('submits valid head circumference', async () => {
    const handleContinue = jest.fn();
    const { getByTestId } = await renderMobile(
      <HeadCircumferenceScreenScreen onContinue={handleContinue} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('head-input'), '38.5');
    });

    await act(async () => {
      fireEvent.press(getByTestId('continue-btn'));
    });

    expect(handleContinue).toHaveBeenCalledWith('38.5', 'cm', 'MEASURING_TAPE');
  });

  test('preserves decimal precision and rejects malformed input', async () => {
    const handleContinue = jest.fn();
    const { getByTestId, findByText } = await renderMobile(
      <HeadCircumferenceScreenScreen onContinue={handleContinue} />
    );

    await act(async () => { fireEvent.changeText(getByTestId('head-input'), '38.50'); });
    await act(async () => { fireEvent.press(getByTestId('continue-btn')); });
    expect(handleContinue).toHaveBeenCalledWith('38.50', 'cm', 'MEASURING_TAPE');

    await act(async () => { fireEvent.changeText(getByTestId('head-input'), '38cm'); });
    await act(async () => { fireEvent.press(getByTestId('continue-btn')); });
    expect(handleContinue).toHaveBeenCalledTimes(1);
    expect(await findByText('Por favor ingresa un perímetro cefálico válido entre 15 y 70 cm.')).toBeTruthy();
  });

  test('accepts the declared lower boundary of 15 cm', async () => {
    const handleContinue = jest.fn();
    const { getByTestId } = await renderMobile(
      <HeadCircumferenceScreenScreen onContinue={handleContinue} />
    );

    await act(async () => { fireEvent.changeText(getByTestId('head-input'), '15'); });
    await act(async () => { fireEvent.press(getByTestId('continue-btn')); });

    expect(handleContinue).toHaveBeenCalledWith('15', 'cm', 'MEASURING_TAPE');
  });

  test('calls onBack when back button is pressed', async () => {
    const handleBack = jest.fn();
    const { getByTestId } = await renderMobile(
      <HeadCircumferenceScreenScreen onContinue={jest.fn()} onBack={handleBack} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('back-btn'));
    });

    expect(handleBack).toHaveBeenCalled();
  });
});
