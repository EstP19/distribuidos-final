import React from 'react';
import { fireEvent, act } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { MediaPickerScreenScreen } from './MediaPickerScreenScreen';

describe('MediaPickerScreenScreen Component', () => {
  test('renders media picker screen and selects items', async () => {
    const onSelectMock = jest.fn();
    const item = { id: 'm1', uri: 'file:///captured.jpg', name: 'Carné de vacunas.jpg', type: 'image' as const };
    const { getByTestId, getByText } = await renderMobile(
      <MediaPickerScreenScreen pickMedia={async () => [item]} onSelectMedia={onSelectMock} />
    );

    expect(getByTestId('media-picker-screen')).toBeTruthy();
    expect(getByText(/Galería de fotos/)).toBeTruthy();

    await act(async () => { fireEvent.press(getByTestId('open-media-library-button')); });
    const item1 = getByTestId('media-item-m1');
    await act(async () => {
      fireEvent.press(item1);
    });

    const confirmBtn = getByTestId('media-picker-confirm-button');
    await act(async () => {
      fireEvent.press(confirmBtn);
    });

    expect(onSelectMock).toHaveBeenCalledWith([
      item,
    ]);
  });

  test('calls onCancel when cancel button pressed', async () => {
    const onCancelMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <MediaPickerScreenScreen onCancel={onCancelMock} />
    );

    fireEvent.press(getByTestId('media-picker-cancel-button'));
    expect(onCancelMock).toHaveBeenCalledTimes(1);
  });
});
