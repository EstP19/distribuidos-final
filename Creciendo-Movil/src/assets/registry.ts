export interface AssetProvenanceRecord {
  id: string;
  filename: string;
  sourceUrl: string;
  creator: string;
  licenseName: string;
  licenseVersion?: string;
  recordId: string;
  downloadDate: string;
  originalChecksum?: string;
  derivativeChecksum?: string;
  transformations: string[];
  attributionRequired: boolean;
  allowedProductUse: string;
  replacementOwner: string;
}

export const ASSET_PROVENANCE_REGISTRY: Record<string, AssetProvenanceRecord> = {
  'creciendo-logo-v1': {
    id: 'creciendo-logo-v1',
    filename: 'icon.png',
    sourceUrl: 'https://creciendo.app/internal/assets/logo-v1',
    creator: 'Creciendo Design Team',
    licenseName: 'Proprietary Original',
    recordId: 'REC-CRECIENDO-2026-001',
    downloadDate: '2026-08-16',
    transformations: ['Exported 1024x1024 PNG for mobile app icon'],
    attributionRequired: false,
    allowedProductUse: 'Creciendo Mobile App Icon',
    replacementOwner: 'Creciendo Design Team',
  },
  'creciendo-splash-v1': {
    id: 'creciendo-splash-v1',
    filename: 'splash-icon.png',
    sourceUrl: 'https://creciendo.app/internal/assets/splash-v1',
    creator: 'Creciendo Design Team',
    licenseName: 'Proprietary Original',
    recordId: 'REC-CRECIENDO-2026-002',
    downloadDate: '2026-08-16',
    transformations: ['Exported PNG for mobile splash screen'],
    attributionRequired: false,
    allowedProductUse: 'Creciendo Mobile Splash Screen',
    replacementOwner: 'Creciendo Design Team',
  },
};

export function getAssetProvenance(assetId: string): AssetProvenanceRecord | undefined {
  return ASSET_PROVENANCE_REGISTRY[assetId];
}

export function isAssetRegistered(assetId: string): boolean {
  return assetId in ASSET_PROVENANCE_REGISTRY;
}
