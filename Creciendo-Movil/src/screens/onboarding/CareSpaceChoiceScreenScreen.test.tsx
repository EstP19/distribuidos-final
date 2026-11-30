import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { CareSpaceChoiceScreenScreen } from './CareSpaceChoiceScreenScreen';

describe('CareSpaceChoiceScreenScreen Component', () => {
  test('renders create and join care space options', async () => {
    const { getByTestId, getByText } = await renderMobile(<CareSpaceChoiceScreenScreen />);

    expect(getByTestId('care-space-choice-screen')).toBeTruthy();
    expect(getByTestId('create-option')).toBeTruthy();
    expect(getByTestId('join-option')).toBeTruthy();
    expect(getByText('Crear un nuevo espacio de cuidado')).toBeTruthy();
  });

  test('toggles option selection when tapped', async () => {
    const onSelectMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <CareSpaceChoiceScreenScreen onSelectOption={onSelectMock} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('join-option'));
    });

    expect(onSelectMock).toHaveBeenCalledWith('join');
  });
});
