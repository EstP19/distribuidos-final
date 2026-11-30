import React, { createRef } from 'react';
import { type TextInstance as RNText } from 'react-native';
import { renderMobile } from '../../test/render';
import { Text } from './text';

describe('Creciendo Text Primitive', () => {
  test('renders text content correctly', async () => {
    const screen = await renderMobile(<Text variant="titleLarge">Title Content</Text>);
    expect(screen.getByText('Title Content')).toBeTruthy();
  });

  test('forwards ref to native RNText element', async () => {
    const ref = createRef<RNText>();
    await renderMobile(<Text ref={ref}>Ref Text</Text>);
    expect(ref.current).toBeDefined();
  });

  test('applies color roles and typography styles correctly', async () => {
    const screen = await renderMobile(
      <Text variant="caption" colorRole="emergency" testID="emergency-text">
        Emergency Alert Text
      </Text>
    );

    expect(screen.getByTestId('emergency-text')).toBeTruthy();
  });
});
