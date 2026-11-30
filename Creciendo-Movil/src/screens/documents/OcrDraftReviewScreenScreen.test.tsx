import React from 'react';
import { fireEvent, act } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { OcrDraftReviewScreenScreen } from './OcrDraftReviewScreenScreen';
import { ExtractionDraft } from '../../modules/documents/document-contracts';

const draft: ExtractionDraft = {
  id: '11111111-1111-4111-8111-111111111111',
  documentId: '22222222-2222-4222-8222-222222222222',
  documentSha256: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  processor: 'test-ocr',
  processorVersion: '1.0',
  schemaVersion: 'private-documents.v1',
  outputSha256: 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
  status: 'draft',
  candidates: [
    { field: 'vaccine_name', value: 'Hexavalente', source: { page: 1, start: 0, end: 11 }, confidence: 0.94, trust: 'untrusted', confirmationRequired: true },
    { field: 'vaccine_date', value: '2026-03-15', source: { page: 1, start: 12, end: 22 }, confidence: 0.96, trust: 'untrusted', confirmationRequired: true },
  ],
  warnings: [],
  createdAt: '2026-08-30T12:00:00Z',
  expiresAt: '2026-08-30T13:00:00Z',
};

describe('OcrDraftReviewScreenScreen Component', () => {
  test('renders candidate fields and confirms edited values', async () => {
    const onConfirmMock = jest.fn();
    const { getByTestId, getByText } = await renderMobile(
      <OcrDraftReviewScreenScreen
        documentId={draft.documentId}
        draft={draft}
        onConfirmCandidates={onConfirmMock}
      />
    );

    expect(getByTestId('ocr-draft-review-screen')).toBeTruthy();
    expect(getByText(/Revisar Borrador Extraído/)).toBeTruthy();

    const inputName = getByTestId('ocr-field-input-vaccine_name-0');
    await act(async () => {
      fireEvent.changeText(inputName, 'Hexavalente editada');
    });

    await act(async () => { fireEvent.press(getByTestId('ocr-confirm-vaccine_name-0')); });
    await act(async () => { fireEvent.press(getByTestId('ocr-confirm-vaccine_date-1')); });
    const confirmBtn = getByTestId('ocr-confirm-button');
    await act(async () => {
      fireEvent.press(confirmBtn);
    });

    expect(onConfirmMock).toHaveBeenCalledWith(
      expect.objectContaining({
        vaccine_name: 'Hexavalente editada',
        vaccine_date: '2026-03-15',
      })
    );
  });

  test('handles reject draft action', async () => {
    const onRejectMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <OcrDraftReviewScreenScreen draft={draft} onRejectDraft={onRejectMock} />
    );

    const rejectBtn = getByTestId('ocr-reject-button');
    await act(async () => {
      fireEvent.press(rejectBtn);
    });

    expect(onRejectMock).toHaveBeenCalledTimes(1);
  });
});
