import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { AllergiesScreenScreen } from './AllergiesScreenScreen';

describe('AllergiesScreenScreen Component', () => {
  test('renders allergy options', async () => {
    const { getByTestId, getByText } = await renderMobile(<AllergiesScreenScreen />);

    expect(getByTestId('allergies-screen')).toBeTruthy();
    expect(getByTestId('allergy-option-aplv')).toBeTruthy();
    expect(getByTestId('allergy-option-none')).toBeTruthy();
    expect(getByText('Alergias e Intolerancias')).toBeTruthy();
  });

  test('toggles allergy selection and submits selected IDs', async () => {
    const onSubmitMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <AllergiesScreenScreen
        initialSelectedIds={['aplv']}
        onSubmitAllergies={onSubmitMock}
      />
    );

    fireEvent.press(getByTestId('continue-button'));

    expect(onSubmitMock).toHaveBeenCalledWith(['aplv']);
  });
});
