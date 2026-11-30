import React from 'react';
import { fireEvent, act } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { AttachmentPreviewScreenScreen } from './AttachmentPreviewScreenScreen';

describe('AttachmentPreviewScreenScreen Component', () => {
  test('renders every selected media item before one consented upload', async () => {
    const { getByText } = await renderMobile(
      <AttachmentPreviewScreenScreen
        attachments={[
          { fileUri: 'file:///first.jpg', fileName: 'first.jpg', mimeType: 'image/jpeg', sizeBytes: 100 },
          { fileUri: 'content://second.jpg', fileName: 'second.jpg', mimeType: 'image/jpeg', sizeBytes: 200 },
        ]}
      />
    );

    expect(getByText('first.jpg')).toBeTruthy();
    expect(getByText('second.jpg')).toBeTruthy();
  });

  test('renders attachment preview details and handles confirm upload', async () => {
    const onConfirmMock = jest.fn();
    const { getByTestId, getByText } = await renderMobile(
      <AttachmentPreviewScreenScreen
        fileName="carnet_vacunas.jpg"
        childName="Sofía"
        fileUri="file:///carnet_vacunas.jpg"
        mimeType="image/jpeg"
        sizeBytes={1200000}
        purpose="vaccine_record"
        onConfirmUpload={onConfirmMock}
      />
    );

    expect(getByTestId('attachment-preview-screen')).toBeTruthy();
    expect(getByText(/Confirmar vista previa/)).toBeTruthy();
    expect(getByText(/Carné de vacunación/)).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('preview-consent-button'));
    });

    const confirmBtn = getByTestId('preview-confirm-upload-button');
    await act(async () => {
      fireEvent.press(confirmBtn);
    });

    expect(onConfirmMock).toHaveBeenCalledTimes(1);
  });

  test('handles retake or replace action', async () => {
    const onRetakeMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <AttachmentPreviewScreenScreen onRetakeOrRemove={onRetakeMock} />
    );

    const retakeBtn = getByTestId('preview-retake-button');
    await act(async () => {
      fireEvent.press(retakeBtn);
    });

    expect(onRetakeMock).toHaveBeenCalledTimes(1);
  });
});
