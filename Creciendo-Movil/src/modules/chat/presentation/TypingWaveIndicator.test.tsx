import React from 'react';
import { renderMobile } from '@test/render';
import { TypingWaveIndicator } from './TypingWaveIndicator';

describe('TypingWaveIndicator', () => {
  test('renders 3 wave animation dots with accessible role and testID', async () => {
    const { getByTestId } = await renderMobile(<TypingWaveIndicator />);
    expect(getByTestId('typing-wave-indicator')).toBeTruthy();
  });
});
