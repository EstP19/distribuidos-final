import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { CardCaptureEntryScreen } from './CardCaptureEntryScreen';

describe('CardCaptureEntryScreen', () => {
  test('renders title, privacy card, and action buttons', async () => {
    const onTakePhoto = jest.fn();
    const onSelectFile = jest.fn();

    const { getByTestId, getByText } = await renderMobile(
      <CardCaptureEntryScreen onTakePhoto={onTakePhoto} onSelectFile={onSelectFile} />
    );

    expect(getByTestId('card-capture-title')).toBeTruthy();
    expect(getByTestId('privacy-notice-card')).toBeTruthy();
    expect(getByText(/Aviso de Privacidad y Validación/)).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('take-photo-btn'));
    });
    expect(onTakePhoto).toHaveBeenCalledTimes(1);

    await act(async () => {
      fireEvent.press(getByTestId('select-file-btn'));
    });
    expect(onSelectFile).toHaveBeenCalledTimes(1);
  });
});
