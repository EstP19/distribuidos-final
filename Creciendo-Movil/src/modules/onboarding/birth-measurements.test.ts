import { childBirthMeasurements } from './birth-measurements';
test('restores canonical birth dimensions and preserves explicit cm and kg units',()=>{
  expect(childBirthMeasurements({birth_weight_grams:3200,birth_length_cm:'50.25',birth_head_circumference_cm:34.5},{birthWeightKg:9,birthHeightCm:70,birthHeadCm:42})).toEqual({birthWeightKg:3.2,birthHeightCm:50.25,birthHeadCm:34.5});
});
test('does not manufacture missing birth data from other child fields',()=>{
  expect(childBirthMeasurements({})).toEqual({birthWeightKg:undefined,birthHeightCm:undefined,birthHeadCm:undefined});
});
