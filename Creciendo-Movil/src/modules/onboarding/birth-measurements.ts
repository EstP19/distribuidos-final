type StoredBirth = Readonly<{ birth_weight_grams?: unknown; birth_length_cm?: unknown; birth_head_circumference_cm?: unknown }>;
type LegacyBirth = Readonly<{birthWeightKg?: unknown;birthHeightCm?: unknown;birthHeadCm?: unknown}>;
function positive(value:unknown):number|undefined {
  if(typeof value!=='number'&&typeof value!=='string')return undefined;
  const numeric=Number(value);return Number.isFinite(numeric)&&numeric>0?numeric:undefined;
}
/** Birth metadata never comes from a later anthropometry history entry. */
export function childBirthMeasurements(stored:StoredBirth,legacy?:LegacyBirth|null){
  const grams=positive(stored.birth_weight_grams);
  return {
    birthWeightKg:grams===undefined?positive(legacy?.birthWeightKg):grams/1000,
    birthHeightCm:positive(stored.birth_length_cm)??positive(legacy?.birthHeightCm),
    birthHeadCm:positive(stored.birth_head_circumference_cm)??positive(legacy?.birthHeadCm),
  };
}
