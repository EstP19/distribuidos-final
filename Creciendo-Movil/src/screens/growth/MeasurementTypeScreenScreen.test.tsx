import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { MeasurementTypeScreenScreen } from './MeasurementTypeScreenScreen';

describe('MeasurementTypeScreenScreen', () => {
  test('renders options header and title', async () => {
    const { getByText } = await renderMobile(
      <MeasurementTypeScreenScreen onSelectType={jest.fn()} onCancel={jest.fn()} />
    );
    expect(getByText('Selecciona el tipo de medición')).toBeTruthy();
  });

  test('calls onSelectType with WEIGHT when weight button is pressed', async () => {
    const handleSelectType = jest.fn();
    const { getByTestId } = await renderMobile(
      <MeasurementTypeScreenScreen onSelectType={handleSelectType} />
    );

    fireEvent.press(getByTestId('select-weight-btn'));
    expect(handleSelectType).toHaveBeenCalledWith('WEIGHT');
  });

  test('calls onSelectType with LENGTH_HEIGHT when length button is pressed', async () => {
    const handleSelectType = jest.fn();
    const { getByTestId } = await renderMobile(
      <MeasurementTypeScreenScreen onSelectType={handleSelectType} />
    );

    fireEvent.press(getByTestId('select-length-btn'));
    expect(handleSelectType).toHaveBeenCalledWith('LENGTH_HEIGHT');
  });

  test('calls onSelectType with HEAD_CIRCUMFERENCE when head button is pressed', async () => {
    const handleSelectType = jest.fn();
    const { getByTestId } = await renderMobile(
      <MeasurementTypeScreenScreen onSelectType={handleSelectType} />
    );

    fireEvent.press(getByTestId('select-head-btn'));
    expect(handleSelectType).toHaveBeenCalledWith('HEAD_CIRCUMFERENCE');
  });

  test('calls onCancel when cancel button is pressed', async () => {
    const handleCancel = jest.fn();
    const { getByTestId } = await renderMobile(
      <MeasurementTypeScreenScreen onSelectType={jest.fn()} onCancel={handleCancel} />
    );

    fireEvent.press(getByTestId('cancel-btn'));
    expect(handleCancel).toHaveBeenCalled();
  });
});
