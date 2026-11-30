export interface FileValidationOptions { readonly maxSizeBytes?: number; readonly allowedMimeTypes?: readonly string[]; readonly allowedExtensions?: readonly string[]; readonly maxDimension?: number }
export interface FileValidationInput {
  readonly fileName: string;
  readonly mimeType: string;
  readonly sizeBytes: number;
  readonly bytes?: Uint8Array;
  readonly width?: number;
  readonly height?: number;
  readonly sha256?: string;
  readonly computeSha256?: (bytes: Uint8Array) => string;
}
export type FileValidationResult =
  | Readonly<{ valid: true; normalizedFileName: string; mimeType: string; sizeBytes: number; sha256?: string; errorCode?: never }>
  | Readonly<{ valid: false; errorCode: FileValidationErrorCode; message: string }>;
export type FileValidationErrorCode = 'INVALID_INPUT' | 'INVALID_EXTENSION' | 'UNSUPPORTED_MIME' | 'FILE_TOO_LARGE' | 'FILE_EMPTY' | 'CONTENT_MISMATCH' | 'INVALID_DIMENSIONS' | 'CHECKSUM_MISMATCH';

const DEFAULT_MAX_SIZE = 10 * 1024 * 1024;
const DEFAULT_MIMES = ['image/jpeg', 'image/png', 'image/heic', 'application/pdf'] as const;
const DEFAULT_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.heic', '.pdf'] as const;
const HASH = /^[a-f0-9]{64}$/u;
const EXTENSION_BY_MIME: Readonly<Record<string, readonly string[]>> = { 'image/jpeg': ['.jpg', '.jpeg'], 'image/png': ['.png'], 'image/heic': ['.heic'], 'application/pdf': ['.pdf'] };

function fail(errorCode: FileValidationErrorCode, message: string): FileValidationResult { return Object.freeze({ valid: false as const, errorCode, message }); }
function magicMatches(mime: string, bytes: Uint8Array): boolean {
  if (mime === 'image/jpeg') return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (mime === 'image/png') return bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
  if (mime === 'application/pdf') return bytes.length >= 4 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
  if (mime === 'image/heic') return bytes.length >= 12 && bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70;
  return false;
}

export class FileValidationService {
  public static validateFileInput(input: FileValidationInput, options: FileValidationOptions = {}): FileValidationResult {
    if (typeof input.fileName !== 'string' || input.fileName.length === 0 || input.fileName.length > 256 || /[\\/\u0000-\u001f]/u.test(input.fileName)) return fail('INVALID_INPUT', 'El nombre del archivo no es válido.');
    const mimeType = input.mimeType.toLowerCase();
    const allowedMimes = options.allowedMimeTypes ?? DEFAULT_MIMES;
    const allowedExtensions = options.allowedExtensions ?? DEFAULT_EXTENSIONS;
    if (!allowedMimes.includes(mimeType)) return fail('UNSUPPORTED_MIME', `El tipo MIME '${input.mimeType}' no está permitido.`);
    if (!Number.isInteger(input.sizeBytes) || input.sizeBytes <= 0) return fail('FILE_EMPTY', 'El archivo está vacío.');
    const maxSize = options.maxSizeBytes ?? DEFAULT_MAX_SIZE;
    if (!Number.isInteger(maxSize) || maxSize <= 0 || input.sizeBytes > maxSize) return fail('FILE_TOO_LARGE', 'El archivo supera el tamaño máximo permitido.');
    const extension = input.fileName.match(/\.[a-z0-9]+$/iu)?.[0].toLowerCase() ?? '';
    if (!allowedExtensions.includes(extension)) return fail('INVALID_EXTENSION', 'La extensión del archivo no está permitida.');
    if (!EXTENSION_BY_MIME[mimeType]?.includes(extension)) return fail('CONTENT_MISMATCH', 'La extensión no corresponde al tipo MIME.');
    if (input.bytes && !magicMatches(mimeType, input.bytes)) return fail('CONTENT_MISMATCH', 'El contenido no corresponde al tipo declarado.');
    const { width, height } = input;
    if (width !== undefined || height !== undefined) {
      if (typeof width !== 'number' || typeof height !== 'number' || !Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0 || width > (options.maxDimension ?? 10000) || height > (options.maxDimension ?? 10000)) return fail('INVALID_DIMENSIONS', 'Las dimensiones del archivo no son válidas.');
    }
    if (input.sha256 !== undefined && (!HASH.test(input.sha256) || !input.computeSha256 || !input.bytes || input.computeSha256(input.bytes) !== input.sha256)) return fail('CHECKSUM_MISMATCH', 'La suma de comprobación del archivo no coincide.');
    const base = input.fileName.slice(0, -extension.length).replace(/[^a-zA-Z0-9_-]/gu, '_');
    const result = { valid: true as const, normalizedFileName: `${base}${extension}`, mimeType, sizeBytes: input.sizeBytes, ...(input.sha256 ? { sha256: input.sha256 } : {}) };
    return Object.freeze(result);
  }

  public static validateFile(fileName: string, mimeType: string, sizeBytes: number, options?: FileValidationOptions): FileValidationResult { return this.validateFileInput({ fileName, mimeType, sizeBytes }, options); }
}
