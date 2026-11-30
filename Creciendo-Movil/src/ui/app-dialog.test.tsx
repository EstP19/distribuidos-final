import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { View } from 'react-native';
import { AppDialogRoot, DialogAwareModal } from './app-dialog';
import { AppAlert } from './app-dialog-store';

it('shows a confirmation above an open form, preserving cancel and one-shot action semantics', async () => {
  const remove = jest.fn();
  const closeForm = jest.fn();
  const request = () => AppAlert.alert('Eliminar registro', 'La acción es permanente.', [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Eliminar', style: 'destructive', onPress: remove },
  ]);
  await render(
    <AppDialogRoot>
      <DialogAwareModal visible onRequestClose={closeForm}><View testID="edit-form" /></DialogAwareModal>
    </AppDialogRoot>,
  );
  await screen.findByTestId('edit-form');
  await fireEventAsyncAlert(request);
  expect(await screen.findByTestId('creciendo-app-dialog')).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }));
  expect(remove).not.toHaveBeenCalled();
  expect(closeForm).not.toHaveBeenCalled();
  expect(screen.queryByText('Eliminar registro')).toBeNull();

  await fireEventAsyncAlert(request);
  await fireEvent.press(screen.getByRole('button', { name: 'Eliminar' }));
  expect(remove).toHaveBeenCalledTimes(1);
  expect(screen.getByTestId('edit-form')).toBeOnTheScreen();
});

it('queues follow-up notices and supplies a Spanish dismissal action', async () => {
  await render(<AppDialogRoot><View /></AppDialogRoot>);
  await fireEventAsyncAlert(() => {
    AppAlert.alert('No se pudo guardar');
    AppAlert.alert('Perfil actualizado');
  });
  expect(screen.queryByText('Perfil actualizado')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Entendido' }));
  expect(screen.getByText('Perfil actualizado')).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Entendido' }));
  expect(screen.queryByTestId('creciendo-app-dialog')).toBeNull();
});

async function fireEventAsyncAlert(show: () => void) {
  await act(async () => { show(); });
}
