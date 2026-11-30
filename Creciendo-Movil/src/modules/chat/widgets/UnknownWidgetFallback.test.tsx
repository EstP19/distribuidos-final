import React from 'react';
import { renderMobile } from '@test/render';
import { UnknownWidgetFallback } from './UnknownWidgetFallback';

describe('UnknownWidgetFallback (CR-13-33)', () => {
  test('renders safe fallback component with name and version info', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <UnknownWidgetFallback name="future_ai_feature" version="3.1.0" payload={{ raw: 'secret' }} />
    );

    expect(getByTestId('unknown-widget-fallback')).toBeTruthy();
    expect(getByText(/Contenido interactivo no compatible \(future_ai_feature v3.1.0\)/i)).toBeTruthy();
  });
});
