import React from 'react';
import { fireEvent, act, waitFor } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { UploadOperationResult, UploadProgressScreenScreen } from './UploadProgressScreenScreen';

const deferred = <T,>() => {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((resolvePromise) => { resolve = resolvePromise; });
  return { promise, resolve };
};

describe('UploadProgressScreenScreen Component', () => {
  test('shows real determinate progress and cancels the active operation', async () => {
    const transfer = deferred<UploadOperationResult>();
    const onCancelMock = jest.fn();
    const uploadMock = jest.fn(async ({ onProgress }: { onProgress: (progress: { bytesUploaded: number; totalBytes: number; percentage: number }) => void; signal: AbortSignal }) => {
      onProgress({ bytesUploaded: 25, totalBytes: 100, percentage: 25 });
      return transfer.promise;
    });
    const { getByTestId, getByText } = await renderMobile(
      <UploadProgressScreenScreen
        fileName="carnet.jpg"
        upload={uploadMock}
        onCancelUpload={onCancelMock}
      />
    );

    expect(getByTestId('upload-progress-screen')).toBeTruthy();
    await waitFor(() => expect(getByText('25% completado')).toBeTruthy());
    expect(getByTestId('upload-progress-section')).toBeTruthy();

    const cancelBtn = getByTestId('upload-cancel-button');
    await act(async () => {
      fireEvent.press(cancelBtn);
    });

    expect(onCancelMock).toHaveBeenCalledTimes(1);
    expect(getByTestId('upload-cancelled-box')).toBeTruthy();
    transfer.resolve({ ok: true, documentId: 'ignored-after-cancel' });
    await act(async () => { await Promise.resolve(); });
    expect(getByTestId('upload-cancelled-box')).toBeTruthy();
  });

  test('renders a safe error and retries once without starting duplicates', async () => {
    const retryUpload = jest.fn()
      .mockResolvedValueOnce({ ok: false, code: 'NETWORK_ERROR', message: 'No disponible' } satisfies UploadOperationResult)
      .mockResolvedValueOnce({ ok: true, documentId: 'document-id' } satisfies UploadOperationResult);
    const onRetryMock = jest.fn();
    const { getByTestId, getByText } = await renderMobile(
      <UploadProgressScreenScreen upload={retryUpload} onRetryUpload={onRetryMock} />
    );

    await waitFor(() => expect(getByTestId('upload-error-box')).toBeTruthy());
    expect(getByText('No disponible')).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('upload-retry-button'));
    });

    await waitFor(() => expect(getByTestId('upload-success-box')).toBeTruthy());
    expect(retryUpload).toHaveBeenCalledTimes(2);
    expect(onRetryMock).toHaveBeenCalledTimes(1);
  });

  test('renders completed state', async () => {
    const onDoneMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <UploadProgressScreenScreen initialStatus="completed" onDone={onDoneMock} />
    );

    expect(getByTestId('upload-success-box')).toBeTruthy();

    const doneBtn = getByTestId('upload-done-button');
    await act(async () => {
      fireEvent.press(doneBtn);
    });

    expect(onDoneMock).toHaveBeenCalledTimes(1);
  });
});
