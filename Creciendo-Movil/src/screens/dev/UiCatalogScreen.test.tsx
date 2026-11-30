import React from 'react';
import { renderMobile } from '../../../test/render';
import { UiCatalogScreen } from './UiCatalogScreen';

describe('UiCatalogScreen Component', () => {
  test('renders header and all catalog sections cleanly', async () => {
    const screen = await renderMobile(<UiCatalogScreen />);

    expect(screen.getByRole('header')).toBeTruthy();
    expect(screen.getByText('Creciendo UI Catalog (Dev)')).toBeTruthy();

    expect(screen.getByTestId('section-typography')).toBeTruthy();
    expect(screen.getByTestId('section-buttons')).toBeTruthy();
    expect(screen.getByTestId('section-inputs')).toBeTruthy();
    expect(screen.getByTestId('section-surfaces')).toBeTruthy();
  });
});
