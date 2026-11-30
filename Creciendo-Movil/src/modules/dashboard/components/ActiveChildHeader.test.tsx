import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../../test/render';
import { ActiveChildHeader } from './ActiveChildHeader';

describe('ActiveChildHeader Component', () => {
  test('renders active child name and care space', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <ActiveChildHeader childFirstName="Sofia" careSpaceName="Familia García" />
    );

    expect(getByTestId('active-child-header')).toBeTruthy();
    expect(getByText('Sofia')).toBeTruthy();
    expect(getByText('Familia García')).toBeTruthy();
  });

  test('triggers onOpenSelector when pressed', async () => {
    const onOpenMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <ActiveChildHeader childFirstName="Sofia" onOpenSelector={onOpenMock} />
    );

    fireEvent.press(getByTestId('active-child-header-button'));

    expect(onOpenMock).toHaveBeenCalledTimes(1);
  });

  test('shows a safe empty state without presenting an old child name', async () => {
    const { getByText, getByTestId, getByLabelText } = await renderMobile(
      <ActiveChildHeader careSpaceName="Familia García" />
    );

    expect(getByText('Sin selección')).toBeTruthy();
    expect(getByTestId('active-child-header')).toBeTruthy();
    expect(getByLabelText('Sin niño seleccionado. Espacio de Cuidado: Familia García. Abrir selector')).toBeTruthy();
  });

  test('exposes busy state and disables every selector trigger while switching', async () => {
    const onOpenMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <ActiveChildHeader childFirstName="Sofia" isSwitching={true} onOpenSelector={onOpenMock} />
    );

    const profileButton = getByTestId('active-child-header-button');
    const avatarButton = getByTestId('active-child-header-avatar-button');
    expect(profileButton.props.accessibilityState).toMatchObject({ disabled: true, busy: true });
    expect(avatarButton.props.accessibilityState).toMatchObject({ disabled: true, busy: true });
    fireEvent.press(profileButton);
    fireEvent.press(avatarButton);
    expect(onOpenMock).not.toHaveBeenCalled();
  });

  test('triggers the selector from the guardian avatar with an accessible label', async () => {
    const onOpenMock = jest.fn();
    const { getByTestId, getByLabelText } = await renderMobile(
      <ActiveChildHeader childFirstName="Sofia" onOpenSelector={onOpenMock} />
    );

    const avatarButton = getByTestId('active-child-header-avatar-button');
    expect(getByLabelText('Abrir selector de perfil')).toBe(avatarButton);
    fireEvent.press(avatarButton);

    expect(onOpenMock).toHaveBeenCalledTimes(1);
  });

  test('renders switching state when isSwitching is true', async () => {
    const { getByText } = await renderMobile(
      <ActiveChildHeader childFirstName="Sofia" isSwitching={true} />
    );

    expect(getByText('Cambiando perfil...')).toBeTruthy();
  });
});
