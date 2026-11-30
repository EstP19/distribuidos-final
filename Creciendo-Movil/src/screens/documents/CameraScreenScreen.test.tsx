import React from 'react';
import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { CameraScreenScreen } from './CameraScreenScreen';

describe('CameraScreenScreen Component', () => {
  test('renders permission prompt when hasPermission is false', async () => {
    const onRequestMock = jest.fn();
    const { getByTestId, getByText } = await renderMobile(
      <CameraScreenScreen hasPermission={false} onRequestPermission={onRequestMock} />
    );

    expect(getByTestId('camera-permission-required')).toBeTruthy();
    expect(getByText(/Permiso de Cámara Requerido/)).toBeTruthy();

    fireEvent.press(getByTestId('grant-camera-permission-button'));
    expect(onRequestMock).toHaveBeenCalledTimes(1);
  });

  test('renders viewfinder and captures photo on shutter press', async () => {
    const onCaptureMock = jest.fn();

    const { getByTestId } = await renderMobile(
      <CameraScreenScreen hasPermission={true} onCapturePhoto={onCaptureMock} capturePhoto={async () => ({ uri: 'file:///captured.jpg', width: 100, height: 100, format: 'jpg' })} />
    );

    expect(getByTestId('camera-screen')).toBeTruthy();

    await act(async () => { fireEvent.press(getByTestId('camera-shutter-button')); });

    await waitFor(() => expect(onCaptureMock).toHaveBeenCalledWith('file:///captured.jpg', { width: 100, height: 100, format: 'jpg' }));
  });
});
