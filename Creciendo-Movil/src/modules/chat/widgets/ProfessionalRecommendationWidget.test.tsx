import React from 'react';
import { renderMobile } from '@test/render';
import { ProfessionalRecommendationWidget } from './ProfessionalRecommendationWidget';

describe('ProfessionalRecommendationWidget (CR-13-30)', () => {
  test('renders non-urgent recommendation to consult pediatrician without contact/booking actions', async () => {
    const payload = {
      reason: 'Erupción cutánea persistente sin fiebre',
      recommendationText: 'Se recomienda agendar una consulta de control con el pediatra tratante.',
    };

    const { getByTestId, getByText } = await renderMobile(
      <ProfessionalRecommendationWidget
        name="professional_recommendation"
        version="1.0.0"
        payload={payload}
      />
    );

    expect(getByTestId('professional-recommendation-widget')).toBeTruthy();
    expect(getByText(/Recomendación de Consulta Pediatría/i)).toBeTruthy();
    expect(getByText(/Erupción cutánea persistente/i)).toBeTruthy();
    expect(getByText(/Se recomienda agendar una consulta de control/i)).toBeTruthy();
    expect(getByText(/Creciendo no reemplaza la evaluación clínica profesional./i)).toBeTruthy();
  });
});
