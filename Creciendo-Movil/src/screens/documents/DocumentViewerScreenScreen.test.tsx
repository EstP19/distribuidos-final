import React from 'react';
import { fireEvent, act } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { DocumentViewerScreenScreen } from './DocumentViewerScreenScreen';

describe('DocumentViewerScreenScreen Component', () => {
  test('renders image document preview', async () => {
    const onCloseMock = jest.fn();
    const { getByTestId, getByText } = await renderMobile(
      <DocumentViewerScreenScreen
        documentId="doc_10"
        fileName="Carné Vacunas.jpg"
        fileUri="file:///protected-cache/doc_10.jpg"
        mimeType="image/jpeg"
        onClose={onCloseMock}
      />
    );

    expect(getByTestId('document-viewer-screen')).toBeTruthy();
    expect(getByText(/Carné Vacunas.jpg/)).toBeTruthy();
    expect(getByTestId('document-image-preview')).toBeTruthy();

    const closeBtn = getByTestId('document-close-button');
    await act(async () => {
      fireEvent.press(closeBtn);
    });

    expect(onCloseMock).toHaveBeenCalledTimes(1);
  });

  test('renders PDF fallback preview', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <DocumentViewerScreenScreen fileUri="file:///protected-cache/doc_11.pdf" mimeType="application/pdf" />
    );

    expect(getByTestId('document-pdf-fallback')).toBeTruthy();
    expect(getByText(/Documento PDF Cifrado/)).toBeTruthy();
  });

  test('renders expired error screen', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <DocumentViewerScreenScreen isExpired={true} />
    );

    expect(getByTestId('document-expired-screen')).toBeTruthy();
    expect(getByText(/Enlace Expirado/)).toBeTruthy();
  });

  test('renders unsupported type screen', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <DocumentViewerScreenScreen isUnsupportedType={true} mimeType="video/mp4" />
    );

    expect(getByTestId('document-unsupported-screen')).toBeTruthy();
    expect(getByText(/Formato No Soportado/)).toBeTruthy();
  });

  test('fails closed when no protected local file is available', async () => {
    const { getByTestId, queryByTestId } = await renderMobile(
      <DocumentViewerScreenScreen documentId="doc_12" mimeType="image/jpeg" />
    );

    expect(getByTestId('document-invalid-screen')).toBeTruthy();
    expect(queryByTestId('document-image-preview')).toBeNull();
  });
});
