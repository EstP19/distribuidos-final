import React from 'react';
import { renderMobile } from '../../../../test/render';
import { CatchUpRecommendation, CatchUpReviewScreen } from './CatchUpReviewScreen';

const sampleRecommendations: CatchUpRecommendation[] = [
  {
    id: 'rec_penta_2',
    vaccineCode: 'PENTA',
    vaccineName: 'Pentavalente',
    recommendedDoseNumber: 2,
    recommendedWindowText: 'Lo antes posible (mínimo 4 semanas tras dosis 1)',
    reasonText: 'Dosis atrasada respecto al esquema regular.',
  },
];

describe('CatchUpReviewScreen', () => {
  test('renders title, safety disclaimer, and recommendations', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <CatchUpReviewScreen recommendations={sampleRecommendations} />
    );

    expect(getByTestId('catch-up-title')).toBeTruthy();
    expect(getByTestId('catch-up-disclaimer-card')).toBeTruthy();
    expect(getByText(/Aviso de Seguridad Clínica/)).toBeTruthy();
    expect(getByTestId('rec-card-rec_penta_2')).toBeTruthy();
  });

  test('renders empty state when recommendations are empty', async () => {
    const { getByTestId } = await renderMobile(<CatchUpReviewScreen recommendations={[]} />);

    expect(getByTestId('catch-up-empty')).toBeTruthy();
  });
});
