import React from 'react';
import { renderMobile } from '../../../test/render';
import { EmailConfirmationScreenScreen } from './EmailConfirmationScreenScreen';

describe('EmailConfirmationScreenScreen Component', () => {
  test('renders confirmed status view correctly', async () => {
    const { getByText } = await renderMobile(
      <EmailConfirmationScreenScreen status="confirmed" />
    );

    expect(getByText('¡Correo Confirmado!')).toBeTruthy();
    expect(getByText('Continuar a Iniciar Sesión')).toBeTruthy();
  });

  test('renders already_confirmed status view correctly', async () => {
    const { getByText } = await renderMobile(
      <EmailConfirmationScreenScreen status="already_confirmed" />
    );

    expect(getByText('Correo Ya Verificado')).toBeTruthy();
    expect(getByText('Ir a Iniciar Sesión')).toBeTruthy();
  });

  test('renders expired status view correctly', async () => {
    const { getByText } = await renderMobile(
      <EmailConfirmationScreenScreen status="expired" />
    );

    expect(getByText('Enlace Expirado')).toBeTruthy();
    expect(getByText('Solicitar Nuevo Enlace')).toBeTruthy();
  });

  test('renders malformed status view correctly', async () => {
    const { getByText } = await renderMobile(
      <EmailConfirmationScreenScreen status="malformed" />
    );

    expect(getByText('Enlace Inválido')).toBeTruthy();
    expect(getByText('Volver a Iniciar Sesión')).toBeTruthy();
  });
});
