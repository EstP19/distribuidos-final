import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { MedicineConcentrationScreenScreen } from './MedicineConcentrationScreenScreen';

describe('MedicineConcentrationScreenScreen', () => {
  test('disables continue until medicine name is entered', async () => {
    const { getByTestId } = await renderMobile(
      <MedicineConcentrationScreenScreen onContinue={jest.fn()} />
    );

    const continueBtn = getByTestId('continue-btn');
    expect(continueBtn.props.accessibilityState?.disabled).toBe(true);
  });

  test('captures fields and triggers onContinue', async () => {
    const onContinue = jest.fn();
    const onBack = jest.fn();

    const { getByTestId } = await renderMobile(
      <MedicineConcentrationScreenScreen onContinue={onContinue} onBack={onBack} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('medicine-name-input'), 'Amoxicilina 500mg');
    });

    await act(async () => {
      fireEvent.changeText(getByTestId('active-ingredient-input'), 'Amoxicilina Trihidrato');
    });

    await act(async () => {
      fireEvent.changeText(getByTestId('concentration-input'), '500 mg');
    });

    await act(async () => {
      fireEvent.press(getByTestId('continue-btn'));
    });

    expect(onContinue).toHaveBeenCalledWith(
      'Amoxicilina 500mg',
      'Amoxicilina Trihidrato',
      '500 mg'
    );

    await act(async () => {
      fireEvent.press(getByTestId('back-btn'));
    });
    expect(onBack).toHaveBeenCalled();
  });
});
