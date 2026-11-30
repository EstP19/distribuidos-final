import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { DomainScreenScreen } from './DomainScreenScreen';

describe('DomainScreenScreen', () => {
  test('disables continue button until domain is selected', async () => {
    const onSelectDomain = jest.fn();
    const { getByTestId } = await renderMobile(
      <DomainScreenScreen onSelectDomain={onSelectDomain} />
    );

    const btn = getByTestId('continue-domain-btn');
    expect(btn.props.accessibilityState?.disabled).toBe(true);
  });

  test('enables continue button upon domain selection and submits', async () => {
    const onSelectDomain = jest.fn();
    const onBack = jest.fn();

    const { getByTestId } = await renderMobile(
      <DomainScreenScreen onSelectDomain={onSelectDomain} onBack={onBack} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('domain-option-GROSS_MOTOR'));
    });

    const btn = getByTestId('continue-domain-btn');
    expect(btn.props.accessibilityState?.disabled).toBeFalsy();

    await act(async () => {
      fireEvent.press(btn);
    });

    expect(onSelectDomain).toHaveBeenCalledWith('GROSS_MOTOR');

    await act(async () => {
      fireEvent.press(getByTestId('back-btn'));
    });
    expect(onBack).toHaveBeenCalled();
  });
});
