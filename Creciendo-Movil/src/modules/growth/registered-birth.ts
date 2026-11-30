import type { Child } from '../../types';
import type { AnthropometryMeasurement, BackendGrowthChart, GrowthMeasurementType } from './growth-contracts';

/** Read-only profile metadata; never a persisted anthropometry record. */
export type RegisteredBirthMetadata = Readonly<Pick<Child, 'birthDate' | 'birthWeightGrams' | 'birthLengthCm' | 'headCircumferenceCm'>>;

export function registeredBirthValue(birth: RegisteredBirthMetadata | undefined, metric: GrowthMeasurementType): Readonly<{ localDate: string; value: string; unit: 'kg' | 'cm' }> | undefined {
  if (!birth || !/^\d{4}-\d{2}-\d{2}$/.test(birth.birthDate)) return undefined;
  const calendar = new Date(`${birth.birthDate}T00:00:00Z`);
  if (!Number.isFinite(calendar.getTime()) || calendar.toISOString().slice(0, 10) !== birth.birthDate) return undefined;
  const raw = metric === 'WEIGHT' ? birth.birthWeightGrams : metric === 'LENGTH_HEIGHT' ? birth.birthLengthCm : birth.headCircumferenceCm;
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw <= 0) return undefined;
  // Dimensional unit conversion only; no age, percentile or assessment is inferred.
  return { localDate: birth.birthDate, value: String(metric === 'WEIGHT' ? raw / 1000 : raw), unit: metric === 'WEIGHT' ? 'kg' : 'cm' };
}

/** Match an actual birth-day observation using backend civil date/age metadata only. */
export function hasCanonicalBirthMeasurement(measurements: readonly AnthropometryMeasurement[], metric: GrowthMeasurementType, date: string, chart?: BackendGrowthChart): boolean {
  return measurements.some(item => item.measurementType === metric && (item.localDate === date || chart?.observations.some(point => point.measurementId === item.id && point.ageMonths === 0)));
}
