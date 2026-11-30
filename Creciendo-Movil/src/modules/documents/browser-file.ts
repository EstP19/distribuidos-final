import { Platform } from 'react-native';

export function isBrowserObjectUrl(value: string): boolean {
  if (Platform.OS !== 'web' || typeof window === 'undefined' || !value.startsWith('blob:')) return false;
  try {
    return new URL(value).origin === window.location.origin;
  } catch {
    return false;
  }
}

export function isLocalDocumentUri(value: unknown): value is string {
  return typeof value === 'string' && (Platform.OS === 'web' ? isBrowserObjectUrl(value) : /^(?:file|content):\/\/[^\s]+$/u.test(value));
}

export async function readBrowserObjectUrl(value: string, signal?: AbortSignal): Promise<Blob | null> {
  if (!isBrowserObjectUrl(value)) return null;
  const response = await fetch(value, { signal });
  return response.ok ? response.blob() : null;
}

export async function toLocalPhotoUri(uri: string): Promise<string> {
  if (Platform.OS !== 'web' || !/^data:image\/(?:jpeg|png);base64,/u.test(uri)) return uri;
  const response = await fetch(uri);
  if (!response.ok) throw new Error('BROWSER_PHOTO_UNAVAILABLE');
  return URL.createObjectURL(await response.blob());
}

export function releaseBrowserObjectUrl(value: string | undefined) {
  if (value && isBrowserObjectUrl(value)) URL.revokeObjectURL(value);
}

export function downloadBrowserFile(url: string, fileName: string) {
  if (!isBrowserObjectUrl(url)) return;
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
  }
}
