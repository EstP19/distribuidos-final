import React from 'react';
import { Text } from 'react-native';
import { renderMobile } from '@test/render';
import { WidgetRegistryWidget } from './WidgetRegistry';
import { registerWidgetPresenter, clearRegistry } from './registry';

describe('WidgetRegistry (CR-13-23)', () => {
  beforeEach(() => {
    clearRegistry();
  });

  test('renders registered widget component when registered name and version match', async () => {
    registerWidgetPresenter('growth_summary', '1.0.0', (props: any) => (
      <Text testID="custom-growth-widget">Growth Summary: {props.payload?.title}</Text>
    ));

    const { getByTestId, getByText } = await renderMobile(
      <WidgetRegistryWidget
        name="growth_summary"
        version="1.0.0"
        payload={{ title: 'Resumen de crecimiento de Mateo' }}
      />
    );

    expect(getByTestId('custom-growth-widget')).toBeTruthy();
    expect(getByText('Growth Summary: Resumen de crecimiento de Mateo')).toBeTruthy();
  });

  test('renders fallback UI when widget name or version is unknown', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <WidgetRegistryWidget
        name="unknown_future_widget"
        version="9.0.0"
        payload={{ data: 123 }}
      />
    );

    expect(getByTestId('unknown-widget-fallback')).toBeTruthy();
    expect(getByText(/Contenido interactivo no compatible/i)).toBeTruthy();
  });
});
