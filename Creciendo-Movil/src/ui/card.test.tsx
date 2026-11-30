import { fireEvent } from '@testing-library/react-native';
import React from 'react';
import { Text as RNText } from 'react-native';
import { renderMobile } from '../../test/render';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './card';

describe('Creciendo Card Primitive', () => {
  test('renders card compound structure correctly', async () => {
    const screen = await renderMobile(
      <Card testID="test-card">
        <CardHeader>
          <CardTitle>Child Development Summary</CardTitle>
          <CardDescription>Monthly Observations</CardDescription>
        </CardHeader>
        <CardContent>
          <RNText>Card Body Content</RNText>
        </CardContent>
        <CardFooter>
          <RNText>Footer Action</RNText>
        </CardFooter>
      </Card>
    );

    expect(screen.getByText('Child Development Summary')).toBeTruthy();
    expect(screen.getByText('Monthly Observations')).toBeTruthy();
    expect(screen.getByText('Card Body Content')).toBeTruthy();
    expect(screen.getByText('Footer Action')).toBeTruthy();
  });

  test('handles press event when onPress is provided', async () => {
    const onPressMock = jest.fn();
    const screen = await renderMobile(
      <Card onPress={onPressMock} selected testID="pressable-card">
        <CardTitle>Interactive Card</CardTitle>
      </Card>
    );

    expect(screen.getByRole('button')).toBeTruthy();
    fireEvent.press(screen.getByRole('button'));
    expect(onPressMock).toHaveBeenCalledTimes(1);
  });
});
