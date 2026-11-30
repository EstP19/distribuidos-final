import { createHash } from 'node:crypto';
import { CheckupWriter, type CheckupMeasurement } from './checkup-writer';

const scope = { actorId: '00000000-0000-4000-8000-000000000001', careSpaceId: '00000000-0000-4000-8000-000000000010', childId: '00000000-0000-4000-8000-000000000011' };
const receipt = { data: [{ observation_id: '00000000-0000-4000-8000-000000000090', outcome: 'created' }], error: null };
const form = { type: 'Control', date: '2026-11-03T15:00:00.000Z', notes: 'Synthetic fixture' };
function setup() {
  let current: typeof scope | null = { ...scope };
  let counter = 90;
  const ports = { getScope: () => current, rpc: jest.fn(async (_name: string, _args: Record<string, unknown>) => receipt), addMeasurement: jest.fn(async (_input: CheckupMeasurement) => ({})), hash: jest.fn(async (v: string) => createHash('sha256').update(v).digest('hex')), randomId: () => `00000000-0000-4000-8000-${String(++counter).padStart(12, '0')}` };
  return { ports, writer: new CheckupWriter(ports), setScope: (next: typeof scope | null) => { current = next; } };
}

test('authenticated actor is never supplied as recorded_by, and failure prevents all measurements', async () => {
  const { ports, writer } = setup();
  ports.rpc.mockResolvedValueOnce({ data: null, error: { message: 'private database details' } } as never);
  await expect(writer.save(scope, { ...form, weight: 7 })).rejects.toThrow('No se pudo guardar el control');
  expect(ports.addMeasurement).not.toHaveBeenCalled();
  expect(ports.rpc.mock.calls[0][1]).not.toHaveProperty('recorded_by');
  expect(ports.rpc.mock.calls[0][1]).toMatchObject({ p_provenance_type: 'guardian', p_status: 'observed' });
});

test('a lost RPC response retries the same confirmed snapshot key and hashes', async () => {
  const { ports, writer } = setup();
  ports.rpc.mockRejectedValueOnce(new Error('private network internals'));
  await expect(writer.save(scope, form)).rejects.toThrow('No se pudo confirmar');
  await writer.save(scope, form);
  expect(ports.rpc.mock.calls[0][1]).toEqual(ports.rpc.mock.calls[1][1]);
});

test('malformed receipts cannot trigger measurements or local success', async () => {
  for (const data of [null, [], [{}], [{ observation_id: 'invalid', outcome: 'created' }], [{ ...receipt.data[0], outcome: 'unknown' }]]) {
    const { ports, writer } = setup(); ports.rpc.mockResolvedValueOnce({ data, error: null } as never);
    await expect(writer.save(scope, { ...form, weight: 7 })).rejects.toThrow('No se pudo confirmar');
    expect(ports.addMeasurement).not.toHaveBeenCalled();
  }
});

test('read-only/revoked permission returned by the server is checked again on a partial retry', async () => {
  const { ports, writer } = setup(); ports.addMeasurement.mockRejectedValueOnce(new Error('connection lost'));
  await expect(writer.save(scope, { ...form, weight: 7 })).rejects.toThrow('El control se guardó');
  ports.rpc.mockResolvedValueOnce({ data: null, error: { code: '42501' } } as never);
  await expect(writer.save(scope, { ...form, weight: 7 })).rejects.toThrow('No se pudo guardar');
  expect(ports.addMeasurement).toHaveBeenCalledTimes(1);
});

test('partial measurement retry preserves keys and skips already confirmed measurements', async () => {
  const { ports, writer } = setup(); ports.addMeasurement.mockResolvedValueOnce({}).mockRejectedValueOnce(new Error('lost height response'));
  await expect(writer.save(scope, { ...form, weight: 7, height: 65, headCircumference: 42 })).rejects.toThrow('El control se guardó');
  await writer.save(scope, { ...form, weight: 7, height: 65, headCircumference: 42 });
  expect(ports.addMeasurement.mock.calls.map(call => call[0].measurementType)).toEqual(['WEIGHT', 'LENGTH_HEIGHT', 'LENGTH_HEIGHT', 'HEAD_CIRCUMFERENCE']);
  expect(ports.addMeasurement.mock.calls[1][0].idempotencyKey).toBe(ports.addMeasurement.mock.calls[2][0].idempotencyKey);
});

test('logout or sibling switch during confirmation prevents the first write', async () => {
  for (const changed of [null, { ...scope, childId: '00000000-0000-4000-8000-000000000012' }]) {
    const { ports, writer, setScope } = setup(); ports.hash.mockImplementationOnce(async () => { setScope(changed); return 'a'.repeat(64); });
    await expect(writer.save(scope, form)).rejects.toThrow('cambió'); expect(ports.rpc).not.toHaveBeenCalled();
  }
});

test('a sibling switch after saving the control prevents all measurement writes', async () => {
  const { ports, writer, setScope } = setup(); ports.rpc.mockImplementationOnce(async () => { setScope({ ...scope, childId: '00000000-0000-4000-8000-000000000012' }); return receipt; });
  await expect(writer.save(scope, { ...form, weight: 7 })).rejects.toThrow('cambió');
  expect(ports.addMeasurement).not.toHaveBeenCalled();
});

test('invalid values are rejected before any remote operation', async () => {
  for (const input of [{ ...form, weight: 0 }, { ...form, height: NaN }, { ...form, date: 'invalid' }, { ...form, notes: 'x'.repeat(2001) }]) {
    const { ports, writer } = setup(); await expect(writer.save(scope, input)).rejects.toThrow('Revisa'); expect(ports.rpc).not.toHaveBeenCalled();
  }
});

test('caller mutations cannot change the confirmed date or target during hashing', async () => {
  const { ports, writer } = setup(); const input = { ...form, weight: 7 }; const target = { childId: scope.childId, careSpaceId: scope.careSpaceId };
  ports.hash.mockImplementationOnce(async value => { input.date = '2026-11-04'; target.childId = '00000000-0000-4000-8000-000000000012'; return createHash('sha256').update(value).digest('hex'); });
  await writer.save(target, input);
  expect(ports.rpc.mock.calls[0][1]).toMatchObject({ p_observed_on: '2026-11-03', p_child_id: scope.childId });
  expect(ports.addMeasurement.mock.calls[0][0]).toMatchObject({ measuredAt: form.date, childId: scope.childId });
});
