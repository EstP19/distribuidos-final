import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { AdministrationDetailsScreenScreen } from './AdministrationDetailsScreenScreen';

describe('AdministrationDetailsScreenScreen', () => {
  test('renders form fields and submits valid details', async () => {
    const onSubmit = jest.fn();

    const { getByTestId } = await renderMobile(
      <AdministrationDetailsScreenScreen vaccineCode="BCG" doseNumber={1} onSubmitDetails={onSubmit} />
    );

    expect(getByTestId('admin-details-title')).toBeTruthy();

    await act(async () => {
      fireEvent.changeText(getByTestId('administered-date-input'), '2026-02-01');
    });

    await act(async () => {
      fireEvent.changeText(getByTestId('lot-number-input'), 'LOT999');
    });

    await act(async () => {
      fireEvent.press(getByTestId('continue-review-btn'));
    });

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0].administeredAt).toBe('2026-02-01');
    expect(onSubmit.mock.calls[0][0].lotNumber).toBe('LOT999');
  });

  test('validates date is not in future', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <AdministrationDetailsScreenScreen vaccineCode="BCG" doseNumber={1} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('administered-date-input'), '2099-01-01');
    });

    await act(async () => {
      fireEvent.press(getByTestId('continue-review-btn'));
    });

    expect(getByTestId('details-error-banner')).toBeTruthy();
    expect(getByText('La fecha no puede ser en el futuro.')).toBeTruthy();
  });
});
