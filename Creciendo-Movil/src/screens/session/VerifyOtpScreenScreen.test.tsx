import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { VerifyOtpScreenScreen } from './VerifyOtpScreenScreen';

describe('VerifyOtpScreenScreen Component', () => {
  test('renders 6-digit code input and verify button', async () => {
    const { getByTestId, getByText } = await renderMobile(<VerifyOtpScreenScreen />);

    expect(getByTestId('otp-input')).toBeTruthy();
    expect(getByText('Verificar Código')).toBeTruthy();
  });

  test('auto-triggers verification when 6 digits are typed', async () => {
    const onVerifyMock = jest.fn().mockResolvedValue(undefined);
    const { getByTestId } = await renderMobile(
      <VerifyOtpScreenScreen onVerifyOtp={onVerifyMock} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('otp-input'), '654321');
    });

    expect(onVerifyMock).toHaveBeenCalledWith('654321');
  });

  test('shows error message for invalid OTP code', async () => {
    const onVerifyMock = jest.fn().mockRejectedValue(new Error('Código expirado'));
    const { getByTestId, getByText } = await renderMobile(
      <VerifyOtpScreenScreen onVerifyOtp={onVerifyMock} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('otp-input'), '000000');
    });

    expect(getByText('Código expirado')).toBeTruthy();
  });
});
