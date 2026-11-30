import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { DocumentPickerScreenScreen } from './DocumentPickerScreenScreen';

const pdf = { id: 'f1', uri: 'file:///selected.pdf', name: 'Resumen clínico.pdf', sizeBytes: 1_540_000, mimeType: 'application/pdf' };

describe('DocumentPickerScreenScreen', () => {
  test('opens the native picker adapter and confirms the selected document', async () => {
    const onSelectMock = jest.fn();
    const { getByTestId } = await renderMobile(<DocumentPickerScreenScreen pickDocument={async () => pdf} onSelectDocument={onSelectMock} />);
    await act(async () => { fireEvent.press(getByTestId('open-document-picker-button')); });
    await act(async () => { fireEvent.press(getByTestId('document-picker-confirm-button')); });
    expect(onSelectMock).toHaveBeenCalledWith(pdf);
  });

  test('rejects a selected document over the declared limit', async () => {
    const { getByTestId } = await renderMobile(<DocumentPickerScreenScreen pickDocument={async () => ({ ...pdf, sizeBytes: 3_200_000 })} maxSizeBytes={1_000_000} />);
    await act(async () => { fireEvent.press(getByTestId('open-document-picker-button')); });
    expect(getByTestId('document-size-error')).toBeTruthy();
    expect(getByTestId('document-picker-confirm-button').props.accessibilityState.disabled).toBe(true);
  });
});
