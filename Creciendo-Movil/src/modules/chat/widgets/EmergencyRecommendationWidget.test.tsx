import React from 'react';
import { renderMobile } from '@test/render';
import { EmergencyRecommendationWidget } from './EmergencyRecommendationWidget';

describe('EmergencyRecommendationWidget (CR-13-31)', () => {
  test('renders approved emergency department warning without interactive buttons, links, or treatments', async () => {
    const payload = {
      message: 'Si observa dificultad para respirar o tirajes en el pecho, diríjase de inmediato al servicio de urgencias más cercano.',
    };

    const { getByTestId, getByText, queryByRole } = await renderMobile(
      <EmergencyRecommendationWidget
        name="emergency_recommendation"
        version="1.0.0"
        payload={payload}
      />
    );

    expect(getByTestId('emergency-recommendation-widget')).toBeTruthy();
    expect(getByText(/ALERTA/i)).toBeTruthy();
    expect(getByText(/diríjase de inmediato al servicio de urgencias/i)).toBeTruthy();

    // Verify zero interactive buttons or links exist
    expect(queryByRole('button')).toBeNull();
  });
});
