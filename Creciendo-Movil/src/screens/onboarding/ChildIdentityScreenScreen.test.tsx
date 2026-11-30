import { AppAlert } from '@/ui/app-dialog-store';
import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { ChildIdentityScreenScreen } from './ChildIdentityScreenScreen';

describe('ChildIdentityScreenScreen Component', () => {
  test('lets the guardian edit family and preferred names in the actual identity-only flow', async () => {
    const onSubmitChildIdentity = jest.fn();
    const view = await renderMobile(<ChildIdentityScreenScreen identityOnly initialChildName="Ana" onSubmitChildIdentity={onSubmitChildIdentity} />);
    await fireEvent.changeText(view.getByTestId('child-family-names-input'), 'García López');
    await fireEvent.changeText(view.getByTestId('child-preferred-name-input'), 'Anita');
    await fireEvent.press(view.getByTestId('continue-button'));
    expect(onSubmitChildIdentity).toHaveBeenCalledWith({ givenNames: 'Ana', familyNames: 'García López', preferredName: 'Anita' });
  });
  test('keeps the form open when saving rejects', async () => {
    const onContinue = jest.fn();
    const alert = jest.spyOn(AppAlert, 'alert').mockImplementation(() => {});
    const warning = jest.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const view = await renderMobile(<ChildIdentityScreenScreen initialChildName="Fixture" initialBirthDate="2025-01-01" onSubmit={jest.fn().mockRejectedValue(new Error('fixture failure'))} onContinue={onContinue} />);
      await fireEvent.press(view.getByTestId('continue-button'));
      expect(onContinue).not.toHaveBeenCalled();
      expect(view.getByTestId('child-name-input').props.value).toBe('Fixture');
      expect(alert).toHaveBeenCalled();
    } finally { alert.mockRestore(); warning.mockRestore(); }
  });
  test('renders child name input and title', async () => {
    const { getByTestId, getByText } = await renderMobile(<ChildIdentityScreenScreen />);

    expect(getByTestId('child-identity-screen')).toBeTruthy();
    expect(getByTestId('child-name-input')).toBeTruthy();
    expect(getByText('Agrega a tu primer hijo')).toBeTruthy();
  });

  test('submits child name on submit button press', async () => {
    const onSubmitMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <ChildIdentityScreenScreen onSubmitChildName={onSubmitMock} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('child-name-input'), 'Leo');
    });
    await act(async () => {
      fireEvent.press(getByTestId('continue-button'));
    });

    expect(onSubmitMock).toHaveBeenCalledWith('Leo');
  });

  test('submits family and preferred names without collapsing them into given names', async () => {
    const onSubmitIdentity = jest.fn();
    const { getByTestId } = await renderMobile(
      <ChildIdentityScreenScreen
        initialChildName="Ana María"
        initialFamilyNames="García López"
        initialPreferredName="Anita"
        onSubmitChildIdentity={onSubmitIdentity}
      />,
    );

    await act(async () => {
      fireEvent.press(getByTestId('continue-button'));
    });

    expect(onSubmitIdentity).toHaveBeenCalledWith({
      givenNames: 'Ana María',
      familyNames: 'García López',
      preferredName: 'Anita',
    });
  });

  test('allows selecting blood type option from health modal and submitting', async () => {
    const onSubmit = jest.fn();
    const { getByTestId, getByText } = await renderMobile(
      <ChildIdentityScreenScreen
        initialChildName="Mateo"
        initialBirthDate="2025-01-01"
        onSubmit={onSubmit}
      />,
    );

    // Open Health modal
    await act(async () => {
      fireEvent.press(getByText('Salud'));
    });

    // Select O+ blood type option
    expect(getByTestId('blood-type-option-O+')).toBeTruthy();
    await act(async () => {
      fireEvent.press(getByTestId('blood-type-option-O+'));
    });

    // Save modal data
    await act(async () => {
      fireEvent.press(getByText('Guardar datos'));
    });

    // Submit form
    await act(async () => {
      fireEvent.press(getByTestId('continue-button'));
    });

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Mateo',
        bloodType: 'O+',
      })
    );
  });

  test('allows adding and removing allergies and history one-by-one and submitting', async () => {
    const onSubmit = jest.fn();
    const { getByTestId, getByText, getByPlaceholderText } = await renderMobile(
      <ChildIdentityScreenScreen
        initialChildName="Lucía"
        initialBirthDate="2025-01-01"
        onSubmit={onSubmit}
      />,
    );

    // Open Health modal
    await act(async () => {
      fireEvent.press(getByText('Salud'));
    });

    // Add allergy: "Proteína de leche"
    const allergyInput = getByPlaceholderText('Ej. Proteína de leche, huevo...');
    await act(async () => {
      fireEvent.changeText(allergyInput, 'Proteína de leche');
    });
    await act(async () => {
      fireEvent.press(getByTestId('btn-add-onboarding-allergy'));
    });

    // Add another allergy: "Huevo"
    await act(async () => {
      fireEvent.changeText(allergyInput, 'Huevo');
    });
    await act(async () => {
      fireEvent.press(getByTestId('btn-add-onboarding-allergy'));
    });

    // Remove "Huevo"
    await act(async () => {
      fireEvent.press(getByTestId('btn-remove-allergy-Huevo'));
    });

    // Add history: "Parto prematuro"
    const historyInput = getByPlaceholderText('Ej. Parto prematuro, asma familiar...');
    await act(async () => {
      fireEvent.changeText(historyInput, 'Parto prematuro');
    });
    await act(async () => {
      fireEvent.press(getByTestId('btn-add-onboarding-history'));
    });

    // Save modal data
    await act(async () => {
      fireEvent.press(getByText('Guardar datos'));
    });

    // Submit form
    await act(async () => {
      fireEvent.press(getByTestId('continue-button'));
    });

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Lucía',
        allergies: ['Proteína de leche'],
        history: ['Parto prematuro'],
      })
    );
  });
});
