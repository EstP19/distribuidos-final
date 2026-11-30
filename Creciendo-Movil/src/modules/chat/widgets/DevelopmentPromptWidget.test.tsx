import React from 'react';
import { renderMobile } from '@test/render';
import { DevelopmentPromptWidget } from './DevelopmentPromptWidget';

describe('DevelopmentPromptWidget (CR-13-27)', () => {
  test('renders educational observation prompt without clinical scores or diagnoses', async () => {
    const payload = {
      domainName: 'Motor grueso',
      promptText: '¿Mateo logra sostener la cabeza erguida al estar boca abajo?',
      ageRangeMonths: '4-6 meses',
    };

    const { getByTestId, getByText } = await renderMobile(
      <DevelopmentPromptWidget name="development_observation_prompt" version="1.0.0" payload={payload} />
    );

    expect(getByTestId('development-prompt-widget')).toBeTruthy();
    expect(getByText(/Observación de Desarrollo - Motor grueso/i)).toBeTruthy();
    expect(getByText(/¿Mateo logra sostener la cabeza/i)).toBeTruthy();
    expect(getByText(/Observación educativa del guardián. No constituye evaluación diagnóstica ni EAD-3./i)).toBeTruthy();
  });
});
