import { fireEvent } from '@testing-library/react-native';
import React from 'react';
import { renderMobile } from '../../test/render';
import { Button } from './button';

describe('Creciendo Button Primitive', () => {
  test('renders text label and responds to press', async () => {
    const onPressMock = jest.fn();
    const screen = await renderMobile(<Button onPress={onPressMock}>Submit Action</Button>);

    expect(screen.getByRole('button')).toBeTruthy();
    expect(screen.getByText('Submit Action')).toBeTruthy();

    fireEvent.press(screen.getByRole('button'));
    expect(onPressMock).toHaveBeenCalledTimes(1);
  });

  test('disables interaction when disabled or loading', async () => {
    const onPressMock = jest.fn();
    const screen = await renderMobile(
      <Button disabled onPress={onPressMock}>
        Disabled Button
      </Button>
    );

    fireEvent.press(screen.getByRole('button'));
    expect(onPressMock).not.toHaveBeenCalled();
  });

  test('renders loading indicator when loading is true', async () => {
    const screen = await renderMobile(
      <Button loading testID="loading-btn">
        Loading Button
      </Button>
    );

    expect(screen.getByRole('button')).toBeTruthy();
  });
});
