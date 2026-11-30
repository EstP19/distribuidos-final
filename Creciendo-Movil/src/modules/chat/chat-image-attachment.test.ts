import {
  validateChatImageAttachment,
  createPrivateAttachmentRef,
  MAX_ATTACHMENT_SIZE_BYTES,
} from './chat-image-attachment';

describe('Chat Image Attachment (CR-13-16)', () => {
  test('validateChatImageAttachment checks allowed mime types and size', () => {
    expect(
      validateChatImageAttachment({
        uri: 'file://local/photo.jpg',
        fileType: 'image/jpeg',
        name: 'photo.jpg',
        sizeBytes: 1024 * 1024, // 1MB
      }).isValid
    ).toBe(true);

    expect(
      validateChatImageAttachment({
        uri: 'file://local/doc.pdf',
        fileType: 'application/pdf',
        name: 'doc.pdf',
        sizeBytes: 1024,
      }).error
    ).toContain('Formato de archivo no permitido');

    expect(
      validateChatImageAttachment({
        uri: 'file://local/huge.png',
        fileType: 'image/png',
        name: 'huge.png',
        sizeBytes: MAX_ATTACHMENT_SIZE_BYTES + 1,
      }).error
    ).toContain('excede el tamaño máximo');
  });

  test('createPrivateAttachmentRef binds attachment to child and conversation without public URL', () => {
    const att = createPrivateAttachmentRef({
      uri: 'file://local/photo.jpg',
      fileType: 'image/jpeg',
      name: 'photo.jpg',
      sizeBytes: 2048,
      childId: 'child-123',
      conversationId: 'conv-456',
    });

    expect(att).not.toBeNull();
    expect(att?.uri).toBe('file://local/photo.jpg');
    expect(att?.uri).not.toContain('http://');
    expect(att?.uri).not.toContain('https://');
  });
});
