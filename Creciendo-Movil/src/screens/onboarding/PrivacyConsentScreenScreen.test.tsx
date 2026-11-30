import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { PrivacyConsentScreenScreen } from './PrivacyConsentScreenScreen';

describe('PrivacyConsentScreenScreen Component', () => {
  test('renders policy details and disables continue button initially', async () => {
    const { getByTestId, getByText } = await renderMobile(<PrivacyConsentScreenScreen />);

    expect(getByTestId('privacy-consent-screen')).toBeTruthy();
    expect(getByText('Términos y Privacidad')).toBeTruthy();
    expect(getByTestId('continue-button').props.accessibilityState?.disabled).toBe(true);
  });

  test('enables continue button when both checkboxes are toggled', async () => {
    const onAcceptMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <PrivacyConsentScreenScreen onAcceptConsent={onAcceptMock} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('terms-checkbox'));
    });
    await act(async () => {
      fireEvent.press(getByTestId('medical-checkbox'));
    });

    expect(onAcceptMock).toHaveBeenCalledWith(true);
    expect(getByTestId('continue-button').props.accessibilityState?.disabled).toBe(false);
  });
});
