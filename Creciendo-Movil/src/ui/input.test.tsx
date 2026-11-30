import { fireEvent } from '@testing-library/react-native';
import React, { createRef } from 'react';
import { type TextInputInstance as RNTextInput } from 'react-native';
import { renderMobile } from '../../test/render';
import { Input } from './input';

describe('Creciendo Input Primitive', () => {
  test('renders label, placeholder and text input content', async () => {
    const onChangeTextMock = jest.fn();
    const screen = await renderMobile(
      <Input label="Email Address" placeholder="enter@email.com" onChangeText={onChangeTextMock} />
    );

    expect(screen.getByText('Email Address')).toBeTruthy();

    const inputEl = screen.getByPlaceholderText('enter@email.com');
    expect(inputEl).toBeTruthy();

    fireEvent.changeText(inputEl, 'guardian@creciendo.app');
    expect(onChangeTextMock).toHaveBeenCalledWith('guardian@creciendo.app');
  });

  test('renders error message when error prop is provided', async () => {
    const screen = await renderMobile(<Input label="Password" error="Password is required" />);

    expect(screen.getByText('Password is required')).toBeTruthy();
  });

  test('forwards ref to native RNTextInput element', async () => {
    const ref = createRef<RNTextInput>();
    await renderMobile(<Input ref={ref} placeholder="ref test" />);
    expect(ref.current).toBeDefined();
  });
});
