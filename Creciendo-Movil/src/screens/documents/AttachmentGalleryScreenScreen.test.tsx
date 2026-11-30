import React from 'react';
import { fireEvent, act } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { AttachmentGalleryScreenScreen } from './AttachmentGalleryScreenScreen';

const documents = [
  { id: '11111111-1111-4111-8111-111111111111', fileName: 'Carné Vacunas 2026.jpg', purpose: 'vaccine_record' as const, uploadedAt: '2026-03-15T12:00:00Z', sizeBytes: 1200000, mimeType: 'image/jpeg', status: 'active' as const },
  { id: '22222222-2222-4222-8222-222222222222', fileName: 'Control Crecimiento.pdf', purpose: 'clinical_attachment' as const, uploadedAt: '2026-02-10T12:00:00Z', sizeBytes: 850000, mimeType: 'application/pdf', status: 'processing' as const },
];

describe('AttachmentGalleryScreenScreen Component', () => {
  test('renders attachment gallery list and handles item click', async () => {
    const onSelectMock = jest.fn();
    const onAddMock = jest.fn();

    const { getByTestId, getByText } = await renderMobile(
      <AttachmentGalleryScreenScreen
        childId="33333333-3333-4333-8333-333333333333"
        careSpaceId="44444444-4444-4444-8444-444444444444"
        childName="Mateo"
        documents={documents}
        onSelectDocument={onSelectMock}
        onAddDocument={onAddMock}
      />
    );

    expect(getByTestId('attachment-gallery-screen')).toBeTruthy();
    expect(getByText(/Expediente de Mateo/)).toBeTruthy();

    const item1 = getByTestId('gallery-item-11111111-1111-4111-8111-111111111111');
    await act(async () => {
      fireEvent.press(item1);
    });

    expect(onSelectMock).toHaveBeenCalledWith('11111111-1111-4111-8111-111111111111');

    const addBtn = getByTestId('gallery-add-button');
    await act(async () => {
      fireEvent.press(addBtn);
    });

    expect(onAddMock).toHaveBeenCalledTimes(1);
  });

  test('renders empty state when documents array is empty', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <AttachmentGalleryScreenScreen childId="33333333-3333-4333-8333-333333333333" careSpaceId="44444444-4444-4444-8444-444444444444" documents={[]} childName="Mateo" />
    );

    expect(getByTestId('gallery-empty-state')).toBeTruthy();
    expect(getByText(/No hay documentos guardados para Mateo/)).toBeTruthy();
  });

  test('renders loading state', async () => {
    const { getByTestId } = await renderMobile(
      <AttachmentGalleryScreenScreen childId="33333333-3333-4333-8333-333333333333" careSpaceId="44444444-4444-4444-8444-444444444444" isLoading={true} />
    );

    expect(getByTestId('gallery-loading')).toBeTruthy();
  });
});
