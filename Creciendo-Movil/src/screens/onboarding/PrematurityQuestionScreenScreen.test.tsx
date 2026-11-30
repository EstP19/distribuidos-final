import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { PrematurityQuestionScreenScreen } from './PrematurityQuestionScreenScreen';

describe('PrematurityQuestionScreenScreen Component', () => {
  test('renders only the prematurity controls', async () => {
    const { getByTestId, getByText } = await renderMobile(<PrematurityQuestionScreenScreen />);

    expect(getByTestId('prematurity-question-screen')).toBeTruthy();
    expect(getByTestId('prematurity-switch')).toBeTruthy();
    expect(() => getByTestId('allergies-input')).toThrow();
    expect(getByText('Detalles Clínicos')).toBeTruthy();
  });

  test('submits clinical details with gestational weeks when premature', async () => {
    const onSubmitMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <PrematurityQuestionScreenScreen
        initialAnswer="yes"
        initialWeeks={34}
        onSubmitClinicalDetails={onSubmitMock}
      />
    );

    expect(getByTestId('weeks-input')).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('continue-button'));
    });

    expect(onSubmitMock).toHaveBeenCalledWith(true, 34);
  });

  test('persists the default term birth choice when the switch is untouched', async () => {
    const onSelectMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <PrematurityQuestionScreenScreen onSelectAnswer={onSelectMock} />,
    );

    await act(async () => {
      fireEvent.press(getByTestId('continue-button'));
    });

    expect(onSelectMock).toHaveBeenCalledWith('no');
  });
});
