import React from 'react';
import { renderMobile } from '../../../../test/render';
import { MeasurementStatuses } from './MeasurementStatuses';

describe('MeasurementStatuses', () => {
  test('renders ACCEPTED status correctly', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <MeasurementStatuses status="ACCEPTED" />
    );

    expect(getByTestId('measurement-status-card')).toBeTruthy();
    expect(getByText('Medición Aceptada')).toBeTruthy();
  });

  test('renders PENDING_VERIFICATION status correctly', async () => {
    const { getByText } = await renderMobile(
      <MeasurementStatuses status="PENDING_VERIFICATION" />
    );

    expect(getByText('Pendiente de Confirmación')).toBeTruthy();
  });

  test('renders INVALID_REJECTED status with explanation', async () => {
    const { getByText } = await renderMobile(
      <MeasurementStatuses status="INVALID_REJECTED" rejectionReason="Valor fisiológicamente implausible" />
    );

    expect(getByText('Medición no registrada')).toBeTruthy();
    expect(getByText('Valor fisiológicamente implausible')).toBeTruthy();
  });

  test('keeps active-child and backend provenance visible when supplied', async () => {
    const { getByLabelText, getByText } = await renderMobile(
      <MeasurementStatuses
        status="ACCEPTED"
        activeChildName="A"
        sourceLabel="Agent Trujillo"
        sourceVersion="creciendo.anthropometry.v1"
      />
    );

    expect(getByLabelText('Niño activo: A')).toBeTruthy();
    expect(getByText('Fuente: Agent Trujillo · creciendo.anthropometry.v1')).toBeTruthy();
  });
});
