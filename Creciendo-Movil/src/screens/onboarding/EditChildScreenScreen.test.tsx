import React from 'react';
import { fireEvent, waitFor } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { EditChildScreenScreen, type EditChildSaveResult } from './EditChildScreenScreen';

const profile = {
  childId: 'ch_1',
  childName: 'Sofia',
  familyNames: 'Gomez',
  preferredName: 'Sofi',
  birthDate: '2023-05-14',
  referenceSex: 'female' as const,
  allergies: ['none'],
};

const scope = { guardianId: 'guardian-1', careSpaceId: 'cs-1', childId: 'ch_1' } as const;

describe('EditChildScreenScreen', () => {
  test('renders editable fields and protected clinical fields', async () => {
    const { getByTestId, getByText, getByLabelText } = await renderMobile(
      <EditChildScreenScreen initialProfile={profile} scope={scope} />,
    );

    expect(getByTestId('edit-child-screen')).toBeTruthy();
    expect(getByTestId('edit-child-name-input')).toBeTruthy();
    expect(getByTestId('edit-child-family-names-input')).toBeTruthy();
    expect(getByTestId('edit-child-preferred-name-input')).toBeTruthy();
    expect(getByTestId('edit-child-allergies-input')).toBeTruthy();
    expect(getByLabelText('Fecha de nacimiento protegida')).toBeTruthy();
    expect(getByLabelText('Sexo de referencia protegido')).toBeTruthy();
    expect(getByText('Editar Perfil de Sofia')).toBeTruthy();
    expect(getByText('La fecha y el sexo de referencia no se pueden editar aquí.')).toBeTruthy();
  });

  test('renders loading, empty, and recoverable error states', async () => {
    const loading = await renderMobile(<EditChildScreenScreen loadState="loading" />);
    expect(loading.getByLabelText('Cargando perfil del niño')).toBeTruthy();

    const empty = await renderMobile(<EditChildScreenScreen loadState="empty" />);
    expect(empty.getByText('No hay un perfil de niño disponible.')).toBeTruthy();

    const retry = jest.fn();
    const failed = await renderMobile(
      <EditChildScreenScreen loadState="error" errorMessage="No se pudo cargar el perfil." onRetry={retry} />,
    );
    fireEvent.press(failed.getByTestId('retry-load-button'));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  test('requires explicit confirmation before saving and submits an immutable versioned payload', async () => {
    let submitted: unknown;
    const onSaveMock = jest.fn<EditChildSaveResult, [unknown]>((payload) => {
      submitted = payload;
      return { status: 'saved' };
    });
    const { getByTestId, queryByTestId } = await renderMobile(
      <EditChildScreenScreen initialProfile={profile} scope={scope} onSaveProfile={onSaveMock} />,
    );

    fireEvent.press(getByTestId('save-button'));
    await waitFor(() => expect(queryByTestId('edit-confirmation')).toBeTruthy());
    expect(onSaveMock).not.toHaveBeenCalled();

    fireEvent.press(getByTestId('confirm-save-button'));
    await waitFor(() => expect(onSaveMock).toHaveBeenCalledWith(expect.objectContaining({
      contractVersion: 'child-profile-edit.v1',
      childId: 'ch_1',
      careSpaceId: 'cs-1',
      childName: 'Sofia',
    })));
    expect(Object.isFrozen(submitted)).toBe(true);
    expect(Object.isFrozen((submitted as { allergies: readonly string[] }).allergies)).toBe(true);
  });

  test('submits edited names and allergies only, preserving protected fields', async () => {
    const onSaveMock = jest.fn<EditChildSaveResult, [unknown]>(() => ({ status: 'saved' }));
    const { getByTestId } = await renderMobile(
      <EditChildScreenScreen initialProfile={profile} scope={scope} onSaveProfile={onSaveMock} />,
    );

    await fireEvent.changeText(getByTestId('edit-child-name-input'), '  Valentina  ');
    await fireEvent.changeText(getByTestId('edit-child-family-names-input'), '  Gomez Ruiz ');
    await fireEvent.changeText(getByTestId('edit-child-preferred-name-input'), ' Vale ');
    await fireEvent.changeText(getByTestId('edit-child-allergies-input'), 'maní, leche');
    fireEvent.press(getByTestId('save-button'));
    await waitFor(() => expect(getByTestId('confirm-save-button')).toBeTruthy());
    fireEvent.press(getByTestId('confirm-save-button'));

    await waitFor(() => expect(onSaveMock).toHaveBeenCalledWith(expect.objectContaining({
      childName: 'Valentina',
      familyNames: 'Gomez Ruiz',
      preferredName: 'Vale',
      allergies: ['maní', 'leche'],
      birthDate: profile.birthDate,
      referenceSex: profile.referenceSex,
    })));
  });

  test('disables save when the editable name is empty', async () => {
    const onSaveMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <EditChildScreenScreen initialProfile={profile} scope={scope} onSaveProfile={onSaveMock} />,
    );

    await fireEvent.changeText(getByTestId('edit-child-name-input'), '   ');
    expect(getByTestId('save-button').props.accessibilityState.disabled).toBe(true);
    fireEvent.press(getByTestId('save-button'));
    expect(onSaveMock).not.toHaveBeenCalled();
  });

  test('fails closed when the route child does not match the authorized scope', async () => {
    const onSaveMock = jest.fn();
    const { getByTestId, getByText } = await renderMobile(
      <EditChildScreenScreen
        initialProfile={profile}
        scope={{ ...scope, childId: 'ch-foreign' }}
        onSaveProfile={onSaveMock}
      />,
    );

    expect(getByText('Este perfil ya no está disponible en el espacio activo.')).toBeTruthy();
    expect(getByTestId('save-button').props.accessibilityState.disabled).toBe(true);
    expect(onSaveMock).not.toHaveBeenCalled();
  });

  test('renders provider errors without leaking protected identifiers and allows retry', async () => {
    const retry = jest.fn();
    const onSaveMock = jest.fn<EditChildSaveResult, [unknown]>(() => ({
      status: 'error',
      code: 'SERVICE_UNAVAILABLE',
    }));
    const { getByTestId, getByText, queryByText } = await renderMobile(
      <EditChildScreenScreen initialProfile={profile} scope={scope} onSaveProfile={onSaveMock} onRetry={retry} />,
    );

    fireEvent.press(getByTestId('save-button'));
    await waitFor(() => expect(getByTestId('confirm-save-button')).toBeTruthy());
    fireEvent.press(getByTestId('confirm-save-button'));
    await waitFor(() => expect(getByText('No se pudo actualizar el perfil. Intenta nuevamente.')).toBeTruthy());
    expect(queryByText(scope.childId)).toBeNull();
    fireEvent.press(getByTestId('retry-save-button'));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  test.each([
    ['INVALID_PROFILE', 'Revisa la información editable del perfil.'],
    ['UNAUTHORIZED', 'Este perfil ya no está disponible en el espacio activo.'],
    ['REVOKED', 'Este perfil ya no está disponible en el espacio activo.'],
    ['NETWORK_ERROR', 'No se pudo actualizar el perfil. Intenta nuevamente.'],
    ['OFFLINE', 'No se pudo actualizar el perfil. Intenta nuevamente.'],
    ['STALE_RESULT', 'La solicitud ya no es válida. Revisa el perfil e inténtalo de nuevo.'],
    ['PERMANENT_FAILURE', 'No se puede actualizar este perfil con la información actual.'],
  ] as const)('renders a safe message for provider result %s', async (code, message) => {
    const onSaveMock = jest.fn<EditChildSaveResult, [unknown]>(() => ({
      status: 'error',
      code,
    }));
    const view = await renderMobile(
      <EditChildScreenScreen initialProfile={profile} scope={scope} onSaveProfile={onSaveMock} />,
    );

    fireEvent.press(view.getByTestId('save-button'));
    await waitFor(() => expect(view.getByTestId('confirm-save-button')).toBeTruthy());
    fireEvent.press(view.getByTestId('confirm-save-button'));
    await waitFor(() => expect(view.getByText(message)).toBeTruthy());
    view.unmount();
  });

  test('supports cancellation and keeps the save action single-shot while saving', async () => {
    const onCancel = jest.fn();
    const onSaveMock = jest.fn<Promise<EditChildSaveResult>, [unknown]>(() => new Promise(() => undefined));
    const { getByTestId, getByLabelText } = await renderMobile(
      <EditChildScreenScreen initialProfile={profile} scope={scope} onSaveProfile={onSaveMock} onCancel={onCancel} isSaving />,
    );

    expect(getByLabelText('Guardar cambios, guardando')).toBeTruthy();
    expect(getByTestId('save-button').props.accessibilityState.disabled).toBe(true);
    fireEvent.press(getByTestId('cancel-button'));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
