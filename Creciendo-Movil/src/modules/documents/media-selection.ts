import { MAX_DOCUMENT_SIZE_BYTES } from './document-contracts';
import { isLocalDocumentUri } from './browser-file';

export const MAX_MEDIA_SELECTION = 5;

export interface MediaSelectionItem {
  readonly uri: string;
  readonly name: string;
  readonly mimeType: string;
  readonly sizeBytes?: number;
}

const MIME = /^[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]+$/iu;

const isValidItem = (value: unknown): value is MediaSelectionItem => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  const allowedKeys = new Set(['uri', 'name', 'mimeType', 'sizeBytes']);
  if (Object.keys(item).some((key) => !allowedKeys.has(key))) return false;
  if (!isLocalDocumentUri(item.uri)) return false;
  if (typeof item.name !== 'string' || item.name.trim().length === 0 || item.name.length > 256) return false;
  if (typeof item.mimeType !== 'string' || !MIME.test(item.mimeType) || item.mimeType.length > 128) return false;
  if (item.sizeBytes !== undefined && (!Number.isInteger(item.sizeBytes) || Number(item.sizeBytes) < 0 || Number(item.sizeBytes) > MAX_DOCUMENT_SIZE_BYTES)) return false;
  return true;
};

export function serializeMediaSelection(items: readonly MediaSelectionItem[]): string | undefined {
  if (!Array.isArray(items) || items.length === 0 || items.length > MAX_MEDIA_SELECTION || !items.every(isValidItem)) return undefined;
  try {
    return JSON.stringify(items.map((item) => ({ uri: item.uri, name: item.name, mimeType: item.mimeType, ...(item.sizeBytes === undefined ? {} : { sizeBytes: item.sizeBytes }) })));
  } catch {
    return undefined;
  }
}

export function parseMediaSelection(value: unknown): readonly MediaSelectionItem[] {
  if (typeof value !== 'string' || value.length === 0 || value.length > 16_384) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) && parsed.length > 0 && parsed.length <= MAX_MEDIA_SELECTION && parsed.every(isValidItem) ? parsed.map((item) => Object.freeze({ uri: item.uri, name: item.name, mimeType: item.mimeType, ...(item.sizeBytes === undefined ? {} : { sizeBytes: item.sizeBytes }) })) : [];
  } catch {
    return [];
  }
}
