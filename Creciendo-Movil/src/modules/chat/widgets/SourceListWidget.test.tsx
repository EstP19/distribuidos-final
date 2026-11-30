import React from 'react';
import { renderMobile } from '@test/render';
import { SourceListWidget } from './SourceListWidget';

describe('SourceListWidget (CR-13-32)', () => {
  test('renders authoritative sources with organization and publication info', async () => {
    const payload = {
      sources: [
        {
          title: 'Guía de Alimentación Complementaria',
          organization: 'Ministerio de Salud de Colombia / MSP',
          year: 2023,
        },
        {
          title: 'AAP Clinical Practice Guideline for Pediatric Care',
          organization: 'American Academy of Pediatrics',
          year: 2024,
        },
      ],
    };

    const { getByTestId, getByText } = await renderMobile(
      <SourceListWidget name="source_list" version="1.0.0" payload={payload} />
    );

    expect(getByTestId('source-list-widget')).toBeTruthy();
    expect(getByText(/Fuentes y Guías Médicas Consultadas/i)).toBeTruthy();
    expect(getByText(/Guía de Alimentación Complementaria/i)).toBeTruthy();
    expect(getByText(/Ministerio de Salud de Colombia \/ MSP/i)).toBeTruthy();
    expect(getByText(/American Academy of Pediatrics/i)).toBeTruthy();
  });
});
