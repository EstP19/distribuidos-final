export interface CacheScopeContext {
  guardianId: string;
  careSpaceId: string;
  childId: string;
  contractVersion?: string;
}

export type QueryKeySegment = readonly (string | number | Record<string, unknown>)[];

export const CURRENT_CONTRACT_VERSION = 'v1';

export function createChildQueryKey(
  scope: CacheScopeContext,
  resourceName: string,
  ...subPaths: (string | number | Record<string, unknown>)[]
): QueryKeySegment {
  if (!scope.guardianId || !scope.careSpaceId || !scope.childId) {
    throw new Error('[QueryKeys] Guardian ID, Care Space ID, and Child ID are mandatory for child query keys.');
  }

  const version = scope.contractVersion || CURRENT_CONTRACT_VERSION;

  return [
    'creciendo',
    version,
    `guardian:${scope.guardianId}`,
    `space:${scope.careSpaceId}`,
    `child:${scope.childId}`,
    resourceName,
    ...subPaths,
  ] as const;
}

export function createGuardianQueryKey(
  guardianId: string,
  resourceName: string,
  ...subPaths: (string | number | Record<string, unknown>)[]
): QueryKeySegment {
  if (!guardianId) {
    throw new Error('[QueryKeys] Guardian ID is mandatory for guardian query keys.');
  }

  return ['creciendo', CURRENT_CONTRACT_VERSION, `guardian:${guardianId}`, resourceName, ...subPaths] as const;
}

export function isChildQueryKey(key: unknown): boolean {
  if (!Array.isArray(key) || key.length < 6) return false;
  return (
    key[0] === 'creciendo' &&
    typeof key[2] === 'string' &&
    key[2].startsWith('guardian:') &&
    typeof key[3] === 'string' &&
    key[3].startsWith('space:') &&
    typeof key[4] === 'string' &&
    key[4].startsWith('child:')
  );
}
