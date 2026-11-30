import { Attachment } from './chat-contracts';

export const MAX_ATTACHMENT_SIZE_BYTES = 10 * 1024 * 1024; // 10MB limit
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/heic', 'image/webp'];

export interface AttachmentInput {
  uri: string;
  fileType: string;
  name: string;
  sizeBytes: number;
}

export interface CreateAttachmentParams extends AttachmentInput {
  childId: string;
  conversationId: string;
}

export interface AttachmentValidationResult {
  isValid: boolean;
  error?: string;
}

export function validateChatImageAttachment(input: AttachmentInput): AttachmentValidationResult {
  if (!ALLOWED_IMAGE_TYPES.includes(input.fileType.toLowerCase())) {
    return {
      isValid: false,
      error: 'Formato de archivo no permitido. Seleccione una imagen JPG, PNG, WEBP o HEIC.',
    };
  }

  if (input.sizeBytes > MAX_ATTACHMENT_SIZE_BYTES) {
    return {
      isValid: false,
      error: 'La imagen excede el tamaño máximo permitido de 10 MB.',
    };
  }

  return { isValid: true };
}

export function createPrivateAttachmentRef(params: CreateAttachmentParams): Attachment | null {
  const validation = validateChatImageAttachment(params);
  if (!validation.isValid) return null;

  // Verify URL is not public
  if (params.uri.startsWith('http://') || params.uri.startsWith('https://')) {
    return null;
  }

  return {
    id: `att-${params.childId}-${Date.now()}`,
    fileType: params.fileType,
    uri: params.uri,
    name: params.name,
    sizeBytes: params.sizeBytes,
  };
}
