import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { CreateCareSpaceScreenScreen } from './CreateCareSpaceScreenScreen';

describe('CreateCareSpaceScreenScreen Component', () => {
  test('renders care space name input and button', async () => {
    const { getByTestId, getByText } = await renderMobile(<CreateCareSpaceScreenScreen />);

    expect(getByTestId('create-care-space-screen')).toBeTruthy();
    expect(getByTestId('care-space-name-input')).toBeTruthy();
    expect(getByText('¿Cómo se llama tu espacio familiar?')).toBeTruthy();
    expect(getByText('Nombre del espacio familiar')).toBeTruthy();
  });

  test('submits valid care space name when submitted', async () => {
    const onSubmitMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <CreateCareSpaceScreenScreen onSubmitCareSpaceName={onSubmitMock} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('care-space-name-input'), 'Familia Gómez');
    });
    await act(async () => {
      fireEvent.press(getByTestId('continue-button'));
    });

    expect(onSubmitMock).toHaveBeenCalledWith('Familia Gómez');
  });
});
