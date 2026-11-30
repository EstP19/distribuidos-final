import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { NoChildScreenScreen } from './NoChildScreenScreen';

describe('NoChildScreenScreen Component', () => {
  test('renders title and add child button', async () => {
    const { getByTestId, getByText } = await renderMobile(<NoChildScreenScreen />);

    expect(getByTestId('no-child-screen')).toBeTruthy();
    expect(getByText('Sin expediente activo')).toBeTruthy();
    expect(getByTestId('add-child-button')).toBeTruthy();
  });

  test('does not offer creation while authorization is unresolved', async () => {
    const { getByText, queryByTestId, getByTestId } = await renderMobile(
      <NoChildScreenScreen status="loading" />
    );

    expect(getByText('Cargando expedientes')).toBeTruthy();
    expect(queryByTestId('add-child-button')).toBeNull();
    expect(getByTestId('no-child-screen')).toBeTruthy();
  });

  test('fails closed for revoked access and offers retry', async () => {
    const onRetry = jest.fn();
    const { getByText, getByTestId } = await renderMobile(
      <NoChildScreenScreen status="revoked" onRetry={onRetry} />
    );

    expect(getByText('No se puede mostrar el expediente')).toBeTruthy();
    fireEvent.press(getByTestId('retry-child-button'));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test('triggers onAddChild when button is pressed', async () => {
    const onAddChildMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <NoChildScreenScreen onAddChild={onAddChildMock} />
    );

    fireEvent.press(getByTestId('add-child-button'));

    expect(onAddChildMock).toHaveBeenCalledTimes(1);
  });
});
