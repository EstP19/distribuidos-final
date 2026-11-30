import { render, RenderOptions, RenderResult } from '@testing-library/react-native';
import React, { ReactElement } from 'react';

export async function renderMobile(ui: ReactElement, options?: RenderOptions): Promise<RenderResult> {
  return await render(ui, options);
}
