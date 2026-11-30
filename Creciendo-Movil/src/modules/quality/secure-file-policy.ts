const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export interface FilePolicyValidationResult {
  isValid: boolean;
  reason?: string;
}

export function generateOpaqueFilename(originalFilename: string): string {
  const extMatch = originalFilename.match(/\.[0-9a-z]+$/i);
  const ext = extMatch ? extMatch[0].toLowerCase() : '.bin';

  // Generate deterministic pseudo-random hex string without using random PHI data
  const hex = Math.random().toString(36).substring(2, 10) + Math.random().toString(36).substring(2, 10);
  return `${hex}${ext}`;
}

export function validateFilePolicy(filename: string, sizeBytes: number): FilePolicyValidationResult {
  if (sizeBytes > MAX_FILE_SIZE_BYTES) {
    return {
      isValid: false,
      reason: `File size ${sizeBytes} exceeds maximum allowed size of ${MAX_FILE_SIZE_BYTES} bytes.`,
    };
  }

  const extMatch = filename.match(/\.[0-9a-z]+$/i);
  const ext = extMatch ? extMatch[0].toLowerCase() : '';
  const allowedExts = ['.pdf', '.png', '.jpeg', '.jpg'];

  if (!allowedExts.includes(ext)) {
    return {
      isValid: false,
      reason: `File extension ${ext} is not allowed.`,
    };
  }

  return {
    isValid: true,
  };
}
