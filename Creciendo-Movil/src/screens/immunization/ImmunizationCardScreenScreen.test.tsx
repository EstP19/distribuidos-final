import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { ImmunizationCardScreenScreen } from './ImmunizationCardScreenScreen';

describe('ImmunizationCardScreenScreen', () => {
  test('renders title, unofficial disclaimer, preview card, and triggers share/download', async () => {
    const onShare = jest.fn();
    const onDownload = jest.fn();

    const { getByTestId, getByText } = await renderMobile(
      <ImmunizationCardScreenScreen childName="Fixture" pdfUrl="https://example.test/private-document.pdf" generatedAt="2026-11-06" onShareCard={onShare} onDownloadPdf={onDownload} />
    );

    expect(getByTestId('card-screen-title')).toBeTruthy();
    expect(getByTestId('card-disclaimer-card')).toBeTruthy();
    expect(getByText(/Aviso de Documento No Oficial/)).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('share-card-btn'));
    });
    expect(onShare).toHaveBeenCalledTimes(1);

    await act(async () => {
      fireEvent.press(getByTestId('download-pdf-btn'));
    });
    expect(onDownload).toHaveBeenCalledTimes(1);
  });
});

test('missing document hides PDF actions and never invents a child, date or issued document', async () => {
  const view = await renderMobile(<ImmunizationCardScreenScreen onShareCard={jest.fn()} onDownloadPdf={jest.fn()} />);
  expect(view.queryByTestId('share-card-btn')).toBeNull();
  expect(view.queryByTestId('download-pdf-btn')).toBeNull();
  expect(view.queryByText(/Mateo|2026-02-15|Documento emitido/)).toBeNull();
});
