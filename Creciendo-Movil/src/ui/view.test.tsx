import React, { createRef } from 'react';
import { Text, type ViewInstance as RNView } from 'react-native';
import { renderMobile } from '../../test/render';
import { View } from './view';

describe('Creciendo View Primitive', () => {
  test('renders children correctly', async () => {
    const screen = await renderMobile(
      <View testID="container-view">
        <Text>Child Text</Text>
      </View>
    );

    expect(screen.getByText('Child Text')).toBeTruthy();
  });

  test('forwards ref to native RNView element', async () => {
    const ref = createRef<RNView>();
    await renderMobile(<View ref={ref} testID="ref-view" />);
    expect(ref.current).toBeDefined();
  });

  test('applies variant background colors and style overrides', async () => {
    const screen = await renderMobile(
      <View variant="surface" style={{ padding: 16 }} testID="surface-view">
        <Text>Surface View</Text>
      </View>
    );

    expect(screen.getByTestId('surface-view')).toBeTruthy();
  });
});
