import React from 'react';
import { fireEvent, waitFor } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { AccountSettingsScreenScreen } from './AccountSettingsScreenScreen';

describe('AccountSettingsScreenScreen Component', () => {
  test('renders guardian email and care space name', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <AccountSettingsScreenScreen
        guardianEmail="test@guardian.com"
        careSpaceName="Familia Pérez"
      />
    );

    expect(getByTestId('account-settings-screen')).toBeTruthy();
    expect(getByText(/test@guardian.com/)).toBeTruthy();
    expect(getByText('Familia Pérez')).toBeTruthy();
  });

  test('triggers onSignOut when sign out button is pressed', async () => {
    const onSignOutMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <AccountSettingsScreenScreen onSignOut={onSignOutMock} />
    );

    fireEvent.press(getByTestId('settings-sign-out-button'));

    expect(onSignOutMock).toHaveBeenCalledTimes(1);
  });

  test('opens the native theme selector and reports the selected mode', async () => {
    const onThemeModeChange = jest.fn();
    const { getByTestId, getByText } = await renderMobile(
      <AccountSettingsScreenScreen onThemeModeChange={onThemeModeChange} />
    );

    fireEvent.press(getByTestId('settings-theme-selector'));
    await waitFor(() => expect(getByText('Seleccionar tema')).toBeTruthy());
    fireEvent.press(getByTestId('theme-dark-option'));

    expect(onThemeModeChange).toHaveBeenCalledWith('dark');
  });

  test('keeps the active-child action behind the settings boundary', async () => {
    const onOpenChildSelector = jest.fn();
    const { getByTestId } = await renderMobile(
      <AccountSettingsScreenScreen onOpenChildSelector={onOpenChildSelector} />
    );

    const action = getByTestId('settings-select-child-button');
    expect(action.props.accessibilityRole).toBe('button');
    expect(action.props.accessibilityLabel).toMatch(/Espacio de cuidado/);
    fireEvent.press(action);

    expect(onOpenChildSelector).toHaveBeenCalledTimes(1);
  });
});
