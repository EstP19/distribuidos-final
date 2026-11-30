import React from 'react';
import { setTestPlatform } from '@test/fakes/platform';
import { renderMobile } from '@test/render';
import { HomeScreen } from './HomeScreen';

describe('HomeScreen Component', () => {
  test('renders Creciendo header and subtitle on iOS', async () => {
    const restore = setTestPlatform('ios');
    const { getByRole, getByText } = await renderMobile(<HomeScreen />);

    expect(getByRole('header')).toBeTruthy();
    expect(getByText('Creciendo')).toBeTruthy();
    expect(getByText(/Organiza y entiende la salud y desarrollo/i)).toBeTruthy();

    restore();
  });

  test('renders Creciendo header and subtitle on Android', async () => {
    const restore = setTestPlatform('android');
    const { getByRole, getByText } = await renderMobile(<HomeScreen />);

    expect(getByRole('header')).toBeTruthy();
    expect(getByText('Creciendo')).toBeTruthy();
    expect(getByText(/Organiza y entiende la salud y desarrollo/i)).toBeTruthy();

    restore();
  });
});
