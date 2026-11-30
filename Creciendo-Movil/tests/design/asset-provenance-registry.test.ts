import { ASSET_PROVENANCE_REGISTRY, getAssetProvenance, isAssetRegistered } from '../../src/assets/registry';

describe('Asset Provenance Registry Contract', () => {
  test('retrieves provenance records for registered assets', () => {
    expect(isAssetRegistered('creciendo-logo-v1')).toBe(true);
    const logoRecord = getAssetProvenance('creciendo-logo-v1');
    expect(logoRecord).toBeDefined();
    expect(logoRecord?.recordId).toBe('REC-CRECIENDO-2026-001');
    expect(logoRecord?.licenseName).toBe('Proprietary Original');
  });

  test('returns false for unregistered assets', () => {
    expect(isAssetRegistered('unregistered-asset-123')).toBe(false);
    expect(getAssetProvenance('unregistered-asset-123')).toBeUndefined();
  });

  test('ensures asset filenames do not contain personal child identifiers', () => {
    Object.values(ASSET_PROVENANCE_REGISTRY).forEach((record) => {
      expect(record.filename).not.toMatch(/child|patient|medical/i);
      expect(record.id).not.toMatch(/child|patient|medical/i);
    });
  });
});
