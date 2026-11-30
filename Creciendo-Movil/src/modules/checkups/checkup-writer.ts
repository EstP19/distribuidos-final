export interface CheckupInput {
  type: string;
  doctorName?: string;
  date: string;
  weight?: number;
  height?: number;
  headCircumference?: number;
  notes?: string;
  nextAppointmentDate?: string;
}
interface Scope { actorId: string; childId: string; careSpaceId: string }
export interface CheckupMeasurement {
  childId: string; careSpaceId: string; idempotencyKey: string;
  measurementType: 'WEIGHT' | 'LENGTH_HEIGHT' | 'HEAD_CIRCUMFERENCE';
  value: number; unit: 'kg' | 'cm'; measuredAt: string;
}
interface Ports {
  getScope(): Scope | null;
  rpc(name: string, args: Record<string, unknown>): Promise<{ data: unknown; error: unknown }>;
  addMeasurement(input: CheckupMeasurement): Promise<unknown>;
  hash(value: string): Promise<string>;
  randomId(): string;
}
interface Attempt { key: string; observationId?: string; completedTypes: Set<string>; busy: boolean; complete?: boolean }
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;

/** The RPC owns authorization/recorded_by; the native client never repairs RLS. */
export class CheckupWriter {
  private readonly attempts = new Map<string, Attempt>();
  constructor(private readonly ports: Ports) {}

  async save(target: { childId: string; careSpaceId: string }, input: CheckupInput): Promise<{ observationId: string }> {
    const currentScope = this.ports.getScope();
    const scope = currentScope ? Object.freeze({ ...currentScope }) : null;
    if (!scope || ![scope.actorId, target.childId, target.careSpaceId].every(id => uuid.test(id)) ||
      scope.childId !== target.childId || scope.careSpaceId !== target.careSpaceId) {
      throw new Error('El niño activo o la sesión cambió. Abre de nuevo el registro.');
    }
    const assertCurrent = () => {
      const current = this.ports.getScope();
      if (!current || current.actorId !== scope.actorId || current.childId !== scope.childId || current.careSpaceId !== scope.careSpaceId) {
        throw new Error('El niño activo o la sesión cambió. Abre de nuevo el registro.');
      }
    };
    const title = input.type.trim() || 'Control pediátrico';
    const occurredAt = input.date;
    const note = input.notes?.trim();
    const doctor = input.doctorName?.trim();
    const observation = doctor ? `${doctor} · ${note || 'Control realizado satisfactoriamente'}` : note || 'Control pediátrico general';
    if (title.length > 200 || observation.length > 2000 || !/^\d{4}-\d{2}-\d{2}(?:T.*)?$/.test(occurredAt) || !Number.isFinite(Date.parse(occurredAt))) {
      throw new Error('Revisa la fecha y el texto del control.');
    }
    const entries = [
      { measurementType: 'WEIGHT' as const, value: input.weight, unit: 'kg' as const },
      { measurementType: 'LENGTH_HEIGHT' as const, value: input.height, unit: 'cm' as const },
      { measurementType: 'HEAD_CIRCUMFERENCE' as const, value: input.headCircumference, unit: 'cm' as const },
    ].filter(entry => entry.value !== undefined);
    if (entries.some(entry => !Number.isFinite(entry.value) || entry.value! <= 0)) throw new Error('Revisa las medidas del control.');
    const snapshot = JSON.stringify({ ...scope, title, observation, date: occurredAt, entries });
    const inputHash = await this.ports.hash(snapshot);
    assertCurrent();
    if (!/^[a-f0-9]{64}$/.test(inputHash)) throw new Error('No se pudo preparar la confirmación del control.');
    let attempt = this.attempts.get(inputHash);
    if (!attempt) {
      if (this.attempts.size >= 32) {
        for (const [key, value] of this.attempts) if (!value.busy && value.complete) this.attempts.delete(key);
        if (this.attempts.size >= 32) throw new Error('Cierra y vuelve a abrir la pantalla para iniciar otro registro.');
      }
      const key = this.ports.randomId();
      if (!uuid.test(key)) throw new Error('No se pudo preparar la confirmación del control.');
      attempt = { key: `checkup:${key}`, completedTypes: new Set(), busy: false };
      this.attempts.set(inputHash, attempt);
    }
    if (attempt.busy) throw new Error('El control ya se está guardando.');
    attempt.busy = true;
    try {
      {
        const confirmationHash = await this.ports.hash(JSON.stringify({ action: 'confirmed-checkup.v1', inputHash }));
        assertCurrent();
        if (!/^[a-f0-9]{64}$/.test(confirmationHash)) throw new Error('No se pudo preparar la confirmación del control.');
        // Recheck server authorization on every retry, including a saved control.
        const result = await this.ports.rpc('record_development_observation', {
          p_care_space_id: scope.careSpaceId, p_child_id: scope.childId, p_milestone_id: null,
          p_domain: 'general', p_title: title, p_observation: observation, p_observed_on: occurredAt.slice(0, 10),
          p_status: 'observed', p_provenance_type: 'guardian', p_idempotency_key: attempt.key,
          p_input_sha256: inputHash, p_confirmation_sha256: confirmationHash,
          p_supersedes_observation_id: null, p_document_ids: [],
        }).catch(() => { throw new Error('No se pudo confirmar el guardado del control. Reintenta con los mismos datos.'); });
        if (result.error) throw new Error('No se pudo guardar el control. Revisa tu conexión y los permisos del niño.');
        const row = Array.isArray(result.data) && result.data.length === 1 ? result.data[0] as Record<string, unknown> : null;
        if (!row || typeof row.observation_id !== 'string' || !uuid.test(row.observation_id) || !['created', 'idempotent_replay'].includes(String(row.outcome))) {
          throw new Error('No se pudo confirmar el guardado del control. Reintenta con los mismos datos.');
        }
        attempt.observationId = row.observation_id;
      }
      assertCurrent();
      for (const entry of entries) {
        if (attempt.completedTypes.has(entry.measurementType)) continue;
        assertCurrent();
        try {
          await this.ports.addMeasurement({ childId: scope.childId, careSpaceId: scope.careSpaceId, ...entry, value: entry.value!, measuredAt: occurredAt,
            idempotencyKey: `${attempt.key}:${entry.measurementType}` });
        } catch {
          assertCurrent();
          throw new Error('El control se guardó, pero faltan medidas por confirmar. Reintenta con los mismos datos para completarlo sin duplicar registros.');
        }
        attempt.completedTypes.add(entry.measurementType);
        assertCurrent();
      }
      attempt.complete = true;
      return { observationId: attempt.observationId };
    } finally { attempt.busy = false; }
  }
}
