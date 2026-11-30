import { generateOpaqueFilename, validateFilePolicy } from './secure-file-policy';

describe('SecureFilePolicy (CR-14-07)', () => {
  test('generates opaque UUID filenames containing no child names or PHI', () => {
    const filename = generateOpaqueFilename('Mateo_Vacunas_2026.pdf');
    expect(filename).not.toContain('Mateo');
    expect(filename).not.toContain('Vacunas');
    expect(filename).toMatch(/^[a-z0-9-]+\.pdf$/);
  });

  test('validates file size limits and extension compliance', () => {
    const valid = validateFilePolicy('doc.pdf', 5 * 1024 * 1024);
    expect(valid.isValid).toBe(true);

    const oversized = validateFilePolicy('doc.pdf', 15 * 1024 * 1024);
    expect(oversized.isValid).toBe(false);
    expect(oversized.reason).toContain('exceeds maximum allowed size');
  });
});
