import React from 'react';
import { renderMobile } from '@test/render';
import { UnsupportedVersionScreenScreen } from './UnsupportedVersionScreenScreen';

describe('UnsupportedVersionScreenScreen (CR-14-21)', () => {
  test('renders version update notice and current app version details', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <UnsupportedVersionScreenScreen currentVersion="1.0.0" minSupportedVersion="2.0.0" />
    );

    expect(getByTestId('unsupported-version-screen')).toBeTruthy();
    expect(getByText(/Actualización Requerida/i)).toBeTruthy();
    expect(getByText(/Versión actual: 1.0.0/i)).toBeTruthy();
    expect(getByText(/Versión mínima requerida: 2.0.0/i)).toBeTruthy();
  });
});
