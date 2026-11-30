import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { ReviewScreenScreen } from './ReviewScreenScreen';

describe('ReviewScreenScreen Component', () => {
  test('renders review summary title and continue button', async () => {
    const { getByTestId, getByText } = await renderMobile(<ReviewScreenScreen />);

    expect(getByTestId('review-screen')).toBeTruthy();
    expect(getByText('Revisa la información')).toBeTruthy();
    expect(getByTestId('continue-button')).toBeTruthy();
  });

  test('triggers onConfirm when confirm button is pressed', async () => {
    const onConfirmMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <ReviewScreenScreen onConfirm={onConfirmMock} />
    );

    fireEvent.press(getByTestId('continue-button'));

    expect(onConfirmMock).toHaveBeenCalledTimes(1);
  });
});
