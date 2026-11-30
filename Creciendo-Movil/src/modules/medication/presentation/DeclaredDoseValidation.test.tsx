import React from 'react';
import { renderMobile } from '../../../../test/render';
import { DeclaredDoseValidation } from './DeclaredDoseValidation';

describe('DeclaredDoseValidation', () => {
  test('renders VALID status', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <DeclaredDoseValidation
        validationCode="VALID"
        medicineName="Acetaminofén"
        declaredQuantity={5}
        quantityUnit="ml"
      />
    );

    expect(getByTestId('declared-dose-validation-card')).toBeTruthy();
    expect(getByText(/Conforme/)).toBeTruthy();
    expect(getByText(/Aviso Clínico/)).toBeTruthy();
  });

  test('renders EXCEEDS_LIMIT warning status', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <DeclaredDoseValidation
        validationCode="EXCEEDS_LIMIT"
        medicineName="Ibuprofeno"
        declaredQuantity={20}
        quantityUnit="ml"
      />
    );

    expect(getByTestId('declared-dose-validation-card')).toBeTruthy();
    expect(getByText(/Excede Límite de Referencia/)).toBeTruthy();
  });
});
