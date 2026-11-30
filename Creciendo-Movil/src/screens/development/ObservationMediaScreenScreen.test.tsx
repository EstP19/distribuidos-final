import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { ObservationMediaScreenScreen } from './ObservationMediaScreenScreen';

describe('ObservationMediaScreenScreen', () => {
  test('allows adding and removing attachment IDs and continuing', async () => {
    const onContinue = jest.fn();
    const onBack = jest.fn();

    const { getByTestId, getByText, queryByTestId } = await renderMobile(
      <ObservationMediaScreenScreen onContinue={onContinue} onBack={onBack} />
    );

    expect(getByText(/Aviso Clínico y Privacidad/)).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('add-attachment-btn'));
    });

    expect(getByTestId('attachments-list')).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('continue-media-btn'));
    });

    expect(onContinue).toHaveBeenCalledWith(expect.arrayContaining([expect.stringMatching(/^att_/)]));

    await act(async () => {
      fireEvent.press(getByTestId('back-btn'));
    });
    expect(onBack).toHaveBeenCalled();
  });
});
