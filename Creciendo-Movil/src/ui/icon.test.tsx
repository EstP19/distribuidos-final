import React from 'react';
import { Text, View } from 'react-native';
import { renderMobile } from '../../test/render';
import { Icon } from './icon';

const MockIconComponent = ({ size, color, accessibilityLabel }: any) => (
  <View testID="mock-icon-view">
    <Text>{`Icon size:${size} color:${color}`}</Text>
  </View>
);

describe('Creciendo Icon Primitive', () => {
  test('renders icon component with default size and theme color', async () => {
    const screen = await renderMobile(<Icon name={MockIconComponent as any} accessibilityLabel="Heart Icon" />);
    expect(screen.getByTestId('mock-icon-view')).toBeTruthy();
    expect(screen.getByText(/Icon size:24/)).toBeTruthy();
  });

  test('applies custom size and color props correctly', async () => {
    const screen = await renderMobile(
      <Icon name={MockIconComponent as any} size={32} color="#0284C7" accessibilityLabel="Custom Icon" />
    );

    expect(screen.getByText(/Icon size:32 color:#0284C7/)).toBeTruthy();
  });
});
