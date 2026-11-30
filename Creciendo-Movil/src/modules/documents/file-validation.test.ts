import { FileValidationService } from './file-validation';

const bytes = (...values: number[]) => new Uint8Array(values);

describe('FileValidationService', () => {
  test('validates a JPEG and normalizes a user filename without retaining a path', () => {
    const result = FileValidationService.validateFileInput({ fileName: 'carnet de vacunas (1).jpg', mimeType: 'image/jpeg', sizeBytes: 4, bytes: bytes(0xff, 0xd8, 0xff, 0xe0) });
    expect(result.valid).toBe(true);
    if (result.valid) expect(result.normalizedFileName).toBe('carnet_de_vacunas__1_.jpg');
  });

  test('rejects empty, oversized, unsupported, and extension/magic mismatched files', () => {
    expect(FileValidationService.validateFile('empty.pdf', 'application/pdf', 0).errorCode).toBe('FILE_EMPTY');
    expect(FileValidationService.validateFile('large.pdf', 'application/pdf', 20 * 1024 * 1024).errorCode).toBe('FILE_TOO_LARGE');
    expect(FileValidationService.validateFile('script.sh', 'application/x-sh', 1024).errorCode).toBe('UNSUPPORTED_MIME');
    expect(FileValidationService.validateFileInput({ fileName: 'file.exe', mimeType: 'image/jpeg', sizeBytes: 4, bytes: bytes(0xff, 0xd8, 0xff, 0xe0) }).errorCode).toBe('INVALID_EXTENSION');
    expect(FileValidationService.validateFileInput({ fileName: 'file.pdf', mimeType: 'image/jpeg', sizeBytes: 4, bytes: bytes(0x25, 0x50, 0x44, 0x46) }).errorCode).toBe('CONTENT_MISMATCH');
  });

  test('rejects traversal/control names, invalid dimensions, and corrupt checksum', () => {
    expect(FileValidationService.validateFileInput({ fileName: '../secret.pdf', mimeType: 'application/pdf', sizeBytes: 4, bytes: bytes(0x25, 0x50, 0x44, 0x46) }).valid).toBe(false);
    expect(FileValidationService.validateFileInput({ fileName: 'photo.jpg', mimeType: 'image/jpeg', sizeBytes: 4, bytes: bytes(0xff, 0xd8, 0xff, 0xe0), width: 0, height: 10 }).errorCode).toBe('INVALID_DIMENSIONS');
    expect(FileValidationService.validateFileInput({ fileName: 'photo.jpg', mimeType: 'image/jpeg', sizeBytes: 4, bytes: bytes(0xff, 0xd8, 0xff, 0xe0), sha256: 'b'.repeat(64), computeSha256: () => 'a'.repeat(64) }).errorCode).toBe('CHECKSUM_MISMATCH');
  });

  test('accepts PDF and preserves explicit unit-independent byte size', () => {
    const result = FileValidationService.validateFileInput({ fileName: 'result.pdf', mimeType: 'application/pdf', sizeBytes: 4, bytes: bytes(0x25, 0x50, 0x44, 0x46) });
    expect(result).toMatchObject({ valid: true, mimeType: 'application/pdf', sizeBytes: 4 });
  });
});
