import { AppAlert } from '@/ui/app-dialog-store';
import React from 'react';
import { fireEvent, act } from '@testing-library/react-native';
import { getActiveChildNotifications } from '../../modules/reminders/notification-service';
import { renderMobile } from '../../../test/render';
import {
  ExactProfileScreen,
  ChildProfileData,
  UserAccountData,
} from './ExactProfileScreen';

jest.mock('../../modules/reminders/notification-service', () => ({ getActiveChildNotifications: jest.fn(async () => []) }));
jest.mock('../../modules/platform/app-version', () => ({ appVersionLabel: () => 'Creciendo 1.0.0 (build 17)' }));

beforeEach(() => { jest.mocked(getActiveChildNotifications).mockReset().mockResolvedValue([]); });

const sampleUser: UserAccountData = {
  name: 'Juliana Restrepo',
  email: 'juliana@correo.com',
  country: 'Colombia',
  remindersCount: 3,
};

const sampleChildren: ChildProfileData[] = [
  {
    id: 'ch-1',
    name: 'Martina',
    birthDate: '2026-02-19',
    gender: 'female',
    bloodType: 'O+',
    avatarLetter: 'M',
    ageFormatted: '6 meses y 13 días',
    birthWeightKg: 3.4,
    birthHeightCm: 49,
    birthHeadCm: 34,
    allergies: 'Ninguna registrada',
    history: 'Ninguno registrado',
    themeColor: '#38BDF8',
  },
  {
    id: 'ch-2',
    name: 'Samuel',
    birthDate: '2021-05-10',
    gender: 'male',
    bloodType: 'A+',
    avatarLetter: 'S',
    ageFormatted: '5 años y 2 meses',
    birthWeightKg: 3.2,
    birthHeightCm: 50,
    birthHeadCm: 35,
    allergies: 'Ninguna registrada',
    history: 'Ninguno registrado',
    themeColor: '#F59E0B',
  },
];

describe('ExactProfileScreen', () => {
  test('failed child-name persistence leaves the old profile and keeps the edit form available',async()=>{
    const alert=jest.spyOn(AppAlert,'alert').mockImplementation(()=>{});
    const view=await renderMobile(<ExactProfileScreen userAccount={sampleUser} childrenList={sampleChildren} onSaveChildProfile={async()=>{throw Error('Guardado rechazado');}}/>);
    try{
      await act(async()=>{fireEvent.press(view.getByTestId('child-item-ch-1'));});
      await act(async()=>{fireEvent.press(view.getByTestId('btn-edit-child-name'));});
      await act(async()=>{fireEvent.changeText(view.getByTestId('input-modal-child-name'),'Nombre sin guardar');});
      await act(async()=>{fireEvent.press(view.getByTestId('btn-save-child-name'));});
      expect(alert).toHaveBeenLastCalledWith('Error','Guardado rechazado');
      expect(view.getByTestId('input-modal-child-name')).toBeTruthy();
      await act(async()=>{fireEvent.press(view.getByTestId('btn-close-name-modal'));});
      expect(view.queryByText('Nombre sin guardar')).toBeNull();
    }finally{alert.mockRestore();}
  });
  test('failed child removal stays in the child profile and reports the failure',async()=>{
    const alert=jest.spyOn(AppAlert,'alert').mockImplementation(()=>{});
    const view=await renderMobile(<ExactProfileScreen userAccount={sampleUser} childrenList={sampleChildren} onDeleteChild={async()=>{throw Error('Retiro no confirmado');}}/>);
    try{
      await act(async()=>{fireEvent.press(view.getByTestId('child-item-ch-1'));});
      await act(async()=>{fireEvent.press(view.getByTestId('btn-delete-child'));});
      expect(alert.mock.calls.at(-1)?.[1]).toContain('Tu cuenta seguirá activa');
      const confirm=alert.mock.calls.at(-1)?.[2]?.find(b=>b.style==='destructive');
      await act(async()=>{await confirm?.onPress?.();});
      expect(alert).toHaveBeenLastCalledWith('Error','Retiro no confirmado');expect(view.getByTestId('btn-back-child-profile')).toBeTruthy();
    }finally{alert.mockRestore();}
  });
  test('keeps the deletion screen available and reports a server failure',async()=>{
    const alert=jest.spyOn(AppAlert,'alert').mockImplementation(()=>{});
    const onDelete=jest.fn().mockRejectedValue(new Error('No se pudo confirmar la solicitud.'));
    const view=await renderMobile(<ExactProfileScreen userAccount={sampleUser} childrenList={sampleChildren} onDeleteAccount={onDelete}/>);
    await act(async()=>{fireEvent.press(view.getByTestId('btn-go-privacy'));});
    await act(async()=>{fireEvent.changeText(view.getByTestId('input-confirm-delete-account'),'ELIMINAR');});
    await act(async()=>{fireEvent.press(view.getByTestId('btn-confirm-delete-account'));});
    const confirmation=alert.mock.calls.at(-1)?.[2]?.find(button=>button.style==='destructive');
    expect(confirmation?.onPress).toBeDefined();
    await act(async()=>{await confirmation?.onPress?.();});
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(alert).toHaveBeenLastCalledWith('Error','No se pudo confirmar la solicitud.');
    expect(view.getByTestId('btn-confirm-delete-account')).toBeTruthy();
    alert.mockRestore();
  });
  test('renders main profile screen with children list, account details and settings row', async () => {
    const onSignOut = jest.fn();
    const { getByText, getByTestId } = await renderMobile(
      <ExactProfileScreen
        userAccount={sampleUser}
        childrenList={sampleChildren}
        onSignOut={onSignOut}
      />
    );

    expect(getByText('Perfil')).toBeTruthy();
    expect(getByText('Mis hijos')).toBeTruthy();
    expect(getByText('Martina')).toBeTruthy();
    expect(getByText('Samuel')).toBeTruthy();
    expect(getByText('Agregar hijo')).toBeTruthy();
    expect(getByText('Cuenta')).toBeTruthy();
    expect(getByText('Juliana Restrepo')).toBeTruthy();
    expect(getByText(/juliana@correo.com · Colombia/)).toBeTruthy();
    expect(getByText('Configuración')).toBeTruthy();
    expect(getByText('Recordatorios')).toBeTruthy();
    expect(getByText('Privacidad y datos')).toBeTruthy();
    expect(getByText('Acerca de')).toBeTruthy();
    expect(getByText('Creciendo 1.0.0 (build 17)')).toBeTruthy();
    expect(getByTestId('btn-signout')).toBeTruthy();
  });

  test('navigates to Settings view and back to main', async () => {
    const { getByText, getByTestId, queryByText } = await renderMobile(
      <ExactProfileScreen
        userAccount={sampleUser}
        childrenList={sampleChildren}
      />
    );

    // Tap on Configuración
    await act(async () => {
      fireEvent.press(getByTestId('btn-go-settings'));
    });

    expect(getByText('Configuración')).toBeTruthy();
    expect(getByText('Tema y apariencia')).toBeTruthy();
    expect(getByText('Modo claro')).toBeTruthy();
    expect(getByText('Modo oscuro')).toBeTruthy();
    expect(getByText('Automático del sistema')).toBeTruthy();
    expect(getByText('Preferencias')).toBeTruthy();
    expect(getByText('Sistema métrico')).toBeTruthy();
    expect(getByText('Idioma')).toBeTruthy();

    // Tap Modo claro
    await act(async () => {
      fireEvent.press(getByTestId('theme-light'));
    });

    // Tap Modo oscuro
    await act(async () => {
      fireEvent.press(getByTestId('theme-dark'));
    });

    // Go back to main
    await act(async () => {
      fireEvent.press(getByTestId('btn-back-settings'));
    });

    expect(queryByText('Sistema métrico')).toBeNull();
    expect(getByText('Perfil')).toBeTruthy();
  });

  test('renders clean empty state when user has no registered children', async () => {
    const { getByText, queryByText } = await renderMobile(
      <ExactProfileScreen
        userAccount={{
          name: 'rom',
          email: 'tutor-fixture@example.com',
          country: 'Colombia',
        }}
        childrenList={[]}
      />
    );

    expect(getByText('No tienes hijos registrados')).toBeTruthy();
    expect(getByText(/Agrega el perfil de tu bebé para comenzar a monitorear/)).toBeTruthy();
    expect(queryByText('Martina')).toBeNull();
    expect(queryByText('Samuel')).toBeNull();
  });

  test('shows only confirmed device reminders for the active child and removes unsupported switches', async () => {
    jest.mocked(getActiveChildNotifications).mockResolvedValue([{ id: 'confirmed', type: 'checkup', title: 'Confirmed device notice', body: 'Confirmed schedule', badge: 'Control' }]);
    const view = await renderMobile(<ExactProfileScreen userAccount={sampleUser} childrenList={sampleChildren} activeChildId="ch-2" />);
    expect(getActiveChildNotifications).toHaveBeenLastCalledWith('ch-2', '');
    await act(async () => { fireEvent.press(view.getByTestId('btn-go-reminders')); });
    expect(view.getByText('Avisos de Samuel en este dispositivo')).toBeTruthy();
    expect(view.getByText('Confirmed device notice')).toBeTruthy();
    expect(view.queryByTestId('switch-remind-vaccines')).toBeNull();
    expect(view.queryByTestId('switch-remind-growth')).toBeNull();
    expect(view.queryByTestId('btn-silent-hours')).toBeNull();
    expect(view.queryByText('3 activos')).toBeNull();
    await act(async () => { fireEvent.press(view.getByTestId('btn-back-reminders')); });
    expect(view.getByText('Perfil')).toBeTruthy();
  });

  test('navigates to Child Profile view and triggers delete child callback', async () => {
    const onDelete = jest.fn().mockResolvedValue(undefined);
    jest.spyOn(AppAlert, 'alert').mockImplementation((title, message, buttons) => {
      if (buttons && buttons.length > 1 && buttons[1].onPress) {
        buttons[1].onPress();
      }
    });

    const { getByText, getAllByText, getByTestId, queryByText } = await renderMobile(
      <ExactProfileScreen
        userAccount={sampleUser}
        childrenList={sampleChildren}
        onDeleteChild={onDelete}
      />
    );

    // Tap on Martina
    await act(async () => {
      fireEvent.press(getByTestId('child-item-ch-1'));
    });

    expect(getAllByText('Martina').length).toBeGreaterThanOrEqual(1);
    expect(getByText('Fecha de nacimiento')).toBeTruthy();
    expect(getByText('19 de febrero de 2026')).toBeTruthy();
    expect(getByText('Niña')).toBeTruthy();
    expect(getByText('Al nacer')).toBeTruthy();
    expect(getByText('3,4')).toBeTruthy();
    expect(getByText('49')).toBeTruthy();
    expect(getByText('34')).toBeTruthy();

    // Tap delete child
    await act(async () => {
      fireEvent.press(getByTestId('btn-delete-child'));
    });

    expect(onDelete).toHaveBeenCalledWith('ch-1');
  });

  test('navigates to Privacy & Data and interacts with export', async () => {
    const onExport = jest.fn();
    const { getByText, getByTestId, queryByText } = await renderMobile(
      <ExactProfileScreen
        userAccount={sampleUser}
        childrenList={sampleChildren}
        onExportData={onExport}
      />
    );

    // Open privacy
    await act(async () => {
      fireEvent.press(getByTestId('btn-go-privacy'));
    });

    expect(getByText('Privacidad y datos')).toBeTruthy();
    expect(getByText('Los datos de tus hijos son tuyos')).toBeTruthy();
    expect(getByText('Descargar mi información')).toBeTruthy();
    expect(getByText('Eliminar cuenta y datos')).toBeTruthy();
    expect(queryByText(/30 días/)).toBeNull();

    // Tap export
    await act(async () => {
      fireEvent.press(getByTestId('btn-export-data'));
    });
    expect(onExport).toHaveBeenCalled();

    // Verify 3 policy switches are present
    expect(getByTestId('switch-terms-consent')).toBeTruthy();
    expect(getByTestId('switch-privacy-consent')).toBeTruthy();
    expect(getByTestId('switch-ai-consent')).toBeTruthy();

    // Toggle AI consent
    await act(async () => {
      fireEvent(getByTestId('switch-ai-consent'), 'valueChange', true);
    });

    // Go back to main
    await act(async () => {
      fireEvent.press(getByTestId('btn-back-privacy'));
    });

    expect(queryByText('Los datos de tus hijos son tuyos')).toBeNull();
    expect(getByText('Perfil')).toBeTruthy();
  });

  test('requires confirmation keyword ELIMINAR and triggers onDeleteAccount', async () => {
    const onDeleteAccount = jest.fn().mockResolvedValue(undefined);
    jest.spyOn(AppAlert, 'alert').mockImplementation((title, message, buttons) => {
      if (buttons && buttons.length > 1 && buttons[1].onPress) {
        buttons[1].onPress();
      }
    });

    const { getByText, getByTestId } = await renderMobile(
      <ExactProfileScreen
        userAccount={sampleUser}
        childrenList={sampleChildren}
        onDeleteAccount={onDeleteAccount}
      />
    );

    // Open privacy
    await act(async () => {
      fireEvent.press(getByTestId('btn-go-privacy'));
    });

    // Enter confirmation text
    await act(async () => {
      fireEvent.changeText(getByTestId('input-confirm-delete-account'), 'ELIMINAR');
    });

    // Tap delete button
    await act(async () => {
      fireEvent.press(getByTestId('btn-confirm-delete-account'));
    });

    expect(onDeleteAccount).toHaveBeenCalled();
  });

  test('displays dynamic allergies and history accordions, allows adding a new item and deleting selected items', async () => {
    const onSaveChild = jest.fn().mockResolvedValue(undefined);
    jest.spyOn(AppAlert, 'alert').mockImplementation((title, message, buttons) => {
      if (buttons && buttons.length > 1 && buttons[1].onPress) {
        buttons[1].onPress();
      }
    });

    const childrenWithHealth: ChildProfileData[] = [
      {
        ...sampleChildren[0],
        allergies: 'Huevo, Leche de vaca',
        history: 'Parto por cesárea, Reflujo leve',
      },
    ];

    const { getByText, getByTestId, queryByText } = await renderMobile(
      <ExactProfileScreen
        userAccount={sampleUser}
        childrenList={childrenWithHealth}
        onSaveChildProfile={onSaveChild}
      />
    );

    // Open child profile
    await act(async () => {
      fireEvent.press(getByTestId('child-item-ch-1'));
    });

    // Check allergies accordion
    expect(getByText('Alergias')).toBeTruthy();
    expect(getByText('Huevo')).toBeTruthy();
    expect(getByText('Leche de vaca')).toBeTruthy();

    // Check history accordion
    expect(getByText('Antecedentes relevantes')).toBeTruthy();
    expect(getByText('Parto por cesárea')).toBeTruthy();
    expect(getByText('Reflujo leve')).toBeTruthy();

    // Add new allergy via modal
    await act(async () => {
      fireEvent.press(getByTestId('btn-add-allergy'));
    });

    expect(getByText('Agregar Alergia o Intolerancia')).toBeTruthy();

    await act(async () => {
      fireEvent.changeText(getByTestId('input-new-health-item'), 'Penicilina');
    });

    await act(async () => {
      fireEvent.press(getByTestId('btn-save-new-health-item'));
    });

    expect(onSaveChild).toHaveBeenCalledWith('ch-1', {
      allergies: 'Huevo, Leche de vaca, Penicilina',
      silent: true,
    });
    expect(getByText('Penicilina')).toBeTruthy();

    // Toggle delete mode on allergies
    await act(async () => {
      fireEvent.press(getByTestId('btn-trash-allergies'));
    });

    expect(getByText('Selecciona las alergias que deseas eliminar:')).toBeTruthy();

    // Select first allergy (Huevo)
    await act(async () => {
      fireEvent.press(getByTestId('allergy-item-0'));
    });

    // Confirm deletion
    await act(async () => {
      fireEvent.press(getByTestId('btn-confirm-delete-allergies'));
    });

    expect(onSaveChild).toHaveBeenCalledWith('ch-1', {
      allergies: 'Leche de vaca, Penicilina',
      silent: true,
    });
  });

  test('edits child name via modal in-place and saves silently', async () => {
    const onSaveChild = jest.fn().mockResolvedValue(undefined);
    const { getByText, getAllByText, getByTestId } = await renderMobile(
      <ExactProfileScreen
        userAccount={sampleUser}
        childrenList={sampleChildren}
        onSaveChildProfile={onSaveChild}
      />
    );

    // Open Martina profile
    await act(async () => {
      fireEvent.press(getByTestId('child-item-ch-1'));
    });

    // Open edit name modal
    await act(async () => {
      fireEvent.press(getByTestId('btn-edit-child-name'));
    });

    expect(getByText('Editar nombre')).toBeTruthy();
    expect(getByTestId('input-modal-child-name').props.value).toBe('Martina');

    // Change name to Martina Victoria
    await act(async () => {
      fireEvent.changeText(getByTestId('input-modal-child-name'), 'Martina Victoria');
    });

    // Save
    await act(async () => {
      fireEvent.press(getByTestId('btn-save-child-name'));
    });

    expect(onSaveChild).toHaveBeenCalledWith('ch-1', {
      name: 'Martina Victoria',
      silent: true,
    });
    expect(getAllByText('Martina Victoria').length).toBeGreaterThanOrEqual(1);
  });

  test('edits child blood type via modal in-place and saves silently', async () => {
    const onSaveChild = jest.fn().mockResolvedValue(undefined);
    const { getByText, getAllByText, getByTestId } = await renderMobile(
      <ExactProfileScreen
        userAccount={sampleUser}
        childrenList={sampleChildren}
        onSaveChildProfile={onSaveChild}
      />
    );

    // Open Martina profile
    await act(async () => {
      fireEvent.press(getByTestId('child-item-ch-1'));
    });

    // Open edit blood type modal
    await act(async () => {
      fireEvent.press(getByTestId('btn-edit-blood-type'));
    });

    expect(getAllByText('Tipo de sangre').length).toBeGreaterThanOrEqual(1);

    // Select AB+
    await act(async () => {
      fireEvent.press(getByTestId('btn-select-blood-AB+'));
    });

    // Save
    await act(async () => {
      fireEvent.press(getByTestId('btn-save-blood-type'));
    });

    expect(onSaveChild).toHaveBeenCalledWith('ch-1', {
      bloodType: 'AB+',
      silent: true,
    });
    expect(getByText('AB+')).toBeTruthy();
  });

  test('edits birth metrics via modal in-place and saves silently', async () => {
    const onSaveChild = jest.fn().mockResolvedValue(undefined);
    const { getByText, getByTestId } = await renderMobile(
      <ExactProfileScreen
        userAccount={sampleUser}
        childrenList={sampleChildren}
        onSaveChildProfile={onSaveChild}
      />
    );

    // Open Martina profile
    await act(async () => {
      fireEvent.press(getByTestId('child-item-ch-1'));
    });

    // Open edit birth metrics modal
    await act(async () => {
      fireEvent.press(getByTestId('btn-edit-birth-metrics'));
    });

    expect(getByText('Valores al nacer')).toBeTruthy();

    // Change weight, height, head circumference
    await act(async () => {
      fireEvent.changeText(getByTestId('input-modal-birth-weight'), '3.6');
      fireEvent.changeText(getByTestId('input-modal-birth-height'), '51');
      fireEvent.changeText(getByTestId('input-modal-birth-head'), '35.5');
    });

    // Save
    await act(async () => {
      fireEvent.press(getByTestId('btn-save-birth-metrics'));
    });

    expect(onSaveChild).toHaveBeenCalledWith('ch-1', {
      birthWeightKg: 3.6,
      birthHeightCm: 51,
      birthHeadCm: 35.5,
      silent: true,
    });
    expect(getByText('3,6')).toBeTruthy();
    expect(getByText('51')).toBeTruthy();
    expect(getByText('35,5')).toBeTruthy();
  });
});


test('a delayed reminder list from the previous child cannot replace the current child list', async () => {
  let resolveOld!: (items: any[]) => void;
  jest.mocked(getActiveChildNotifications).mockImplementation(id => id === 'ch-1' ? new Promise(resolve => { resolveOld = resolve; }) : Promise.resolve([]));
  const view = await renderMobile(<ExactProfileScreen userAccount={sampleUser} childrenList={sampleChildren} activeChildId="ch-1" />);
  await act(async () => { fireEvent.press(view.getByTestId('btn-go-reminders')); });
  await view.rerender(<ExactProfileScreen userAccount={sampleUser} childrenList={sampleChildren} activeChildId="ch-2" />);
  await act(async () => { resolveOld([{ id: 'old', title: 'Stale child notice', body: 'Old', type: 'checkup', badge: 'Control' }]); });
  expect(view.getByText('Avisos de Samuel en este dispositivo')).toBeTruthy();
  expect(view.queryByText('Stale child notice')).toBeNull();
});
