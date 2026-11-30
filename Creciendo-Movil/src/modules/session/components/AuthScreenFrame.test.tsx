import React from 'react';
import { Text } from '../../../ui';
import { renderMobile } from '../../../../test/render';
import { AuthScreenFrame } from './AuthScreenFrame';

describe('AuthScreenFrame Component', () => {
  test('renders title, subtitle, and children', async () => {
    const { getByText } = await renderMobile(
      <AuthScreenFrame title="Iniciar Sesión" subtitle="Ingresa tus credenciales">
        <Text>Form Elements</Text>
      </AuthScreenFrame>
    );

    expect(getByText('Iniciar Sesión')).toBeTruthy();
    expect(getByText('Ingresa tus credenciales')).toBeTruthy();
    expect(getByText('Form Elements')).toBeTruthy();
  });

  test('renders error message banner when error prop is provided', async () => {
    const { getByText } = await renderMobile(
      <AuthScreenFrame title="Title" error="Credenciales inválidas">
        <Text>Form</Text>
      </AuthScreenFrame>
    );

    expect(getByText('Credenciales inválidas')).toBeTruthy();
  });

  test('renders footer when provided', async () => {
    const { getByText } = await renderMobile(
      <AuthScreenFrame
        title="Title"
        footer={<Text>Crear una cuenta nueva</Text>}
      >
        <Text>Form</Text>
      </AuthScreenFrame>
    );

    expect(getByText('Crear una cuenta nueva')).toBeTruthy();
  });
});
