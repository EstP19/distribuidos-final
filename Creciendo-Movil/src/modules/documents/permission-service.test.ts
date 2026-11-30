import { PermissionAdapter, PermissionService } from './permission-service';

const undetermined = { kind: 'CAMERA' as const, status: 'UNDETERMINED' as const, canAskAgain: true, educationalPromptNeeded: true };

describe('PermissionService', () => {
  test('does not invent a granted permission when no native adapter is configured', async () => {
    await expect(new PermissionService().getStatus('CAMERA')).resolves.toMatchObject({ status: 'UNDETERMINED' });
  });

  test('requests permission when status is undetermined and preserves the provider result', async () => {
    const adapter: PermissionAdapter = {
      checkPermission: jest.fn().mockResolvedValue(undetermined),
      requestPermission: jest.fn().mockResolvedValue({ kind: 'CAMERA', status: 'GRANTED', canAskAgain: true, educationalPromptNeeded: false }),
    };
    const state = await new PermissionService(adapter).requestAccess('CAMERA');
    expect(adapter.requestPermission).toHaveBeenCalledWith('CAMERA');
    expect(state.status).toBe('GRANTED');
  });

  test('does not re-request blocked or permanently denied permissions', async () => {
    const adapter: PermissionAdapter = {
      checkPermission: jest.fn().mockResolvedValue({ kind: 'PHOTO_LIBRARY', status: 'BLOCKED', canAskAgain: false, educationalPromptNeeded: true }),
      requestPermission: jest.fn(),
    };
    const state = await new PermissionService(adapter).requestAccess('PHOTO_LIBRARY');
    expect(adapter.requestPermission).not.toHaveBeenCalled();
    expect(state.status).toBe('BLOCKED');
  });

  test('fails closed when a native provider returns malformed data or throws', async () => {
    const adapter: PermissionAdapter = {
      checkPermission: jest.fn().mockResolvedValue({ kind: 'CAMERA', status: 'UNDETERMINED', canAskAgain: true, educationalPromptNeeded: true }),
      requestPermission: jest.fn().mockRejectedValue(new Error('provider unavailable')),
    };
    const state = await new PermissionService(adapter).requestAccess('CAMERA');
    expect(state.status).toBe('ERROR');
    expect(state.errorCode).toBe('PROVIDER_UNAVAILABLE');
  });

  test('exposes settings as an explicit action without coercing permission', async () => {
    const openSettings = jest.fn().mockResolvedValue(true);
    const adapter: PermissionAdapter = { checkPermission: jest.fn().mockResolvedValue(undetermined), requestPermission: jest.fn(), openSettings };
    const service = new PermissionService(adapter);
    await expect(service.openSettings('CAMERA')).resolves.toEqual({ ok: true });
    expect(openSettings).toHaveBeenCalledWith('CAMERA');
    expect(Object.isFrozen(await service.getStatus('CAMERA'))).toBe(true);
  });
});
