import * as ExpoSharing from 'expo-sharing';
import { Directory, File, Paths } from 'expo-file-system';
import * as Crypto from 'expo-crypto';

export interface ShareDocumentOptions {
  readonly localFilePath: string;
  readonly mimeType: string;
  readonly dialogTitle?: string;
}

export type ShareResult =
  | {
      status: 'success';
      action: 'shared' | 'dismissed';
    }
  | {
      status: 'error';
      code: 'FILE_NOT_FOUND' | 'PERMISSION_DENIED' | 'SHARING_UNAVAILABLE' | 'SHARE_FAILED';
      readonly message: string;
    };

export interface NativeSharingAdapters {
  readonly fileSystem?: Readonly<{ exists: (path: string) => Promise<boolean>; size: (path: string) => Promise<number | null>; copy: (source: string, destination: string) => Promise<void>; remove: (path: string) => Promise<void> }>;
  readonly share?: Readonly<{ isAvailableAsync: () => Promise<boolean>; shareAsync: (path: string, options: { mimeType: string; dialogTitle?: string }) => Promise<'shared' | 'dismissed' | void> }>;
  readonly createShareCopyPath?: (extension: string) => string;
}

const MAX_SHARE_BYTES = 52_428_800;
const URI = /^(?:file|content):\/\/[^\s]+$/u;
const extensionFor = (path: string): string => path.match(/\.(jpg|jpeg|png|heic|pdf|txt)$/iu)?.[1].toLowerCase() ?? 'bin';

export class NativeSharing {
  private readonly fileSystem: NonNullable<NativeSharingAdapters['fileSystem']>;
  private readonly share: NonNullable<NativeSharingAdapters['share']>;
  private readonly createShareCopyPath: NonNullable<NativeSharingAdapters['createShareCopyPath']>;

  public constructor(adapters: NativeSharingAdapters = {}) {
    this.fileSystem = adapters.fileSystem ?? {
      exists: async (path) => new File(path).exists,
      size: async (path) => new File(path).size,
      copy: async (source, destination) => { const sourceFile = new File(source); const destinationFile = new File(destination); destinationFile.parentDirectory.create({ idempotent: true, intermediates: true }); await destinationFile.write(await sourceFile.bytes()); },
      remove: async (path) => { const file = new File(path); if (file.exists) file.delete(); },
    };
    this.share = adapters.share ?? { isAvailableAsync: ExpoSharing.isAvailableAsync, shareAsync: async (path, options) => { await ExpoSharing.shareAsync(path, options); return 'shared'; } };
    this.createShareCopyPath = adapters.createShareCopyPath ?? ((extension) => new File(new Directory(Paths.cache, 'documents-share'), `share-${Crypto.randomUUID()}.${extension}`).uri);
  }

  /** @deprecated Test-only adapter retained for legacy non-document exports; production calls use native sharing below. */
  public async shareDocument(options: ShareDocumentOptions, legacyTestAdapter?: (options: ShareDocumentOptions) => Promise<ShareResult>): Promise<ShareResult> {
    if (legacyTestAdapter) return legacyTestAdapter(options);
    if (!URI.test(options.localFilePath) || !options.mimeType || !this.isSupportedMime(options.mimeType)) return { status: 'error', code: 'FILE_NOT_FOUND', message: 'El archivo privado no es válido.' };
    let copyPath: string | undefined;
    try {
      if (!await this.fileSystem.exists(options.localFilePath)) return { status: 'error', code: 'FILE_NOT_FOUND', message: 'El archivo privado ya no está disponible.' };
      const size = await this.fileSystem.size(options.localFilePath);
      if (!size || size <= 0 || size > MAX_SHARE_BYTES) return { status: 'error', code: 'FILE_NOT_FOUND', message: 'El archivo privado no está disponible para compartir.' };
      if (!await this.share.isAvailableAsync()) return { status: 'error', code: 'SHARING_UNAVAILABLE', message: 'El dispositivo no tiene una aplicación disponible para compartir.' };
      copyPath = this.createShareCopyPath(extensionFor(options.localFilePath));
      if (!URI.test(copyPath)) return { status: 'error', code: 'SHARE_FAILED', message: 'No se pudo preparar una copia temporal segura.' };
      await this.fileSystem.copy(options.localFilePath, copyPath);
      const action = await this.share.shareAsync(copyPath, { mimeType: options.mimeType, dialogTitle: options.dialogTitle });
      return { status: 'success', action: action === 'dismissed' ? 'dismissed' : 'shared' };
    } catch (error) {
      return { status: 'error', code: 'SHARE_FAILED', message: error instanceof Error ? error.message : 'No se pudo compartir el archivo privado.' };
    } finally {
      if (copyPath) { try { await this.fileSystem.remove(copyPath); } catch { /* Cleanup is best effort; no path is exposed to the UI. */ } }
    }
  }

  private isSupportedMime(mimeType: string): boolean {
    return mimeType === 'application/pdf' || mimeType === 'text/plain' || mimeType.startsWith('image/');
  }
}
