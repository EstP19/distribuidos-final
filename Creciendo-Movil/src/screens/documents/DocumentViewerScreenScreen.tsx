import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Image, Platform, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Button, Card, CardContent, Text, View } from '../../ui';
import { isLocalDocumentUri } from '../../modules/documents/browser-file';

export type DocumentViewerState = 'loading' | 'ready' | 'expired' | 'unsupported' | 'invalid' | 'error' | 'offline' | 'unauthorized' | 'revoked';
export type DocumentViewerErrorCode = 'EXPIRED_URL' | 'DOWNLOAD_FAILED' | 'INVALID_INPUT' | 'NETWORK_ERROR' | 'NOT_AUTHORIZED' | 'REVOKED';
export type DocumentLoadResult = Readonly<{ ok: true; fileUri: string; fileName: string; mimeType: string }> | Readonly<{ ok: false; code: DocumentViewerErrorCode; message?: string }>;
export type DocumentLoader = (input: Readonly<{ signal: AbortSignal }>) => Promise<DocumentLoadResult>;

export interface DocumentViewerScreenScreenProps {
  readonly documentId?: string;
  readonly fileName?: string;
  readonly fileUri?: string;
  readonly mimeType?: string;
  readonly isExpired?: boolean;
  readonly isUnsupportedType?: boolean;
  readonly loadDocument?: DocumentLoader;
  readonly onClose?: () => void;
  readonly onRetry?: () => void;
  readonly onShare?: () => void;
  readonly onDelete?: () => void;
}

const isSupportedMime = (value: unknown): value is string => typeof value === 'string' && (value.startsWith('image/') || value === 'application/pdf');
const messageForError = (code: DocumentViewerErrorCode, message?: string): string => message?.trim() || (code === 'EXPIRED_URL' ? 'El acceso temporal venció. Solicita el documento nuevamente.' : code === 'NETWORK_ERROR' ? 'No hay conexión con el servicio. El documento no está disponible.' : code === 'NOT_AUTHORIZED' || code === 'REVOKED' ? 'No tienes permiso para ver este documento.' : 'No fue posible abrir el documento.');

export const DocumentViewerScreenScreen: React.FC<DocumentViewerScreenScreenProps> = ({
  documentId = 'documento privado',
  fileName = 'Documento privado',
  fileUri,
  mimeType = 'application/octet-stream',
  isExpired = false,
  isUnsupportedType = false,
  loadDocument,
  onClose,
  onRetry,
  onShare,
  onDelete,
}) => {
  const [state, setState] = useState<DocumentViewerState>(loadDocument ? 'loading' : isExpired ? 'expired' : isUnsupportedType ? 'unsupported' : !isLocalDocumentUri(fileUri) ? 'invalid' : !isSupportedMime(mimeType) ? 'unsupported' : 'ready');
  const [loadedFile, setLoadedFile] = useState<{ fileUri: string; fileName: string; mimeType: string } | null>(fileUri && isLocalDocumentUri(fileUri) ? { fileUri, fileName, mimeType } : null);
  const [failureMessage, setFailureMessage] = useState<string>();
  const [privacyHidden, setPrivacyHidden] = useState(false);
  const attemptRef = useRef(0);
  const mountedRef = useRef(true);
  const controllerRef = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    if (!loadDocument) return;
    const attempt = ++attemptRef.current;
    const controller = new AbortController();
    controllerRef.current?.abort();
    controllerRef.current = controller;
    setState('loading');
    setFailureMessage(undefined);
    try {
      const result = await loadDocument({ signal: controller.signal });
      if (!mountedRef.current || attemptRef.current !== attempt || controller.signal.aborted) return;
      if (!result.ok) {
        setFailureMessage(messageForError(result.code, result.message));
        setState(result.code === 'EXPIRED_URL' ? 'expired' : result.code === 'NETWORK_ERROR' ? 'offline' : result.code === 'NOT_AUTHORIZED' ? 'unauthorized' : result.code === 'REVOKED' ? 'revoked' : 'error');
        return;
      }
      if (!isLocalDocumentUri(result.fileUri) || !isSupportedMime(result.mimeType) || !result.fileName.trim()) {
        setFailureMessage('El documento recibido no es válido.');
        setState('invalid');
        return;
      }
      setLoadedFile(result);
      setState('ready');
    } catch {
      if (mountedRef.current && attemptRef.current === attempt && !controller.signal.aborted) {
        setFailureMessage(messageForError('DOWNLOAD_FAILED'));
        setState('error');
      }
    }
    finally {
      if (controllerRef.current === controller) controllerRef.current = null;
    }
  }, [loadDocument]);

  useEffect(() => {
    mountedRef.current = true;
    const loadTimer = loadDocument ? setTimeout(() => { void load(); }, 0) : undefined;
    const subscription = AppState.addEventListener('change', (nextState) => setPrivacyHidden(nextState !== 'active'));
    return () => {
      if (loadTimer) clearTimeout(loadTimer);
      controllerRef.current?.abort();
      mountedRef.current = false;
      attemptRef.current += 1;
      subscription.remove();
    };
  }, [load, loadDocument]);

  if (state === 'loading') {
    return <View style={styles.container} testID="document-loading-screen"><Card style={styles.errorCard}><CardContent style={styles.errorContent}><Text variant="titleMedium" style={styles.title}>Abriendo documento...</Text><Text variant="bodyMedium" colorRole="muted">Validando el acceso privado.</Text><Button variant="outline" onPress={onClose} accessibilityLabel="Cancelar apertura del documento" testID="document-loading-close-button">Cancelar</Button></CardContent></Card></View>;
  }

  if (state === 'expired' || state === 'offline' || state === 'unauthorized' || state === 'revoked' || state === 'error') {
    return (
      <View style={styles.container} testID="document-expired-screen">
        <Card style={styles.errorCard}>
          <CardContent style={styles.errorContent}>
            <View style={styles.stateIconBox}>
              <Feather name="lock" size={24} color="#EF4444" />
            </View>
            <Text variant="titleMedium" style={styles.title}>
              {state === 'expired' ? 'Enlace Expirado' : 'No se pudo abrir el documento'}
            </Text>
            <Text variant="bodyMedium" colorRole="muted">
              {failureMessage ?? 'El acceso privado temporal a este documento no está disponible.'}
            </Text>
            {(loadDocument || onRetry) && <Button variant="default" onPress={() => { onRetry?.(); void load(); }} accessibilityLabel="Reintentar apertura del documento" testID="document-retry-button">Reintentar</Button>}
            {onClose && (
              <Button
                variant="outline"
                onPress={onClose}
                accessibilityLabel="Cerrar visor de documento"
                testID="document-expired-close-button"
              >
                Regresar
              </Button>
            )}
          </CardContent>
        </Card>
      </View>
    );
  }

  if (state === 'unsupported') {
    return (
      <View style={styles.container} testID="document-unsupported-screen">
        <Card style={styles.errorCard}>
          <CardContent style={styles.errorContent}>
            <View style={styles.stateIconBox}>
              <Feather name="alert-triangle" size={24} color="#F59E0B" />
            </View>
            <Text variant="titleMedium" style={styles.title}>
              Formato No Soportado
            </Text>
            <Text variant="bodyMedium" colorRole="muted">
              No es posible previsualizar este tipo de archivo ({mimeType}).
            </Text>
            {onClose && (
              <Button
                variant="outline"
                onPress={onClose}
                accessibilityLabel="Regresar al listado"
                testID="document-unsupported-close-button"
              >
                Regresar
              </Button>
            )}
          </CardContent>
        </Card>
      </View>
    );
  }

  if (state === 'invalid' || !loadedFile) {
    return <View style={styles.container} testID="document-invalid-screen"><Card style={styles.errorCard}><CardContent style={styles.errorContent}><Text variant="titleMedium" style={styles.title}>Documento no disponible</Text><Text variant="bodyMedium" colorRole="muted">No se encontró un archivo privado válido para previsualizar.</Text>{onClose && <Button variant="outline" onPress={onClose} accessibilityLabel="Regresar al listado" testID="document-invalid-close-button">Regresar</Button>}</CardContent></Card></View>;
  }

  const activeFile = loadedFile;

  return (
    <View style={styles.container} testID="document-viewer-screen">
      <Card style={styles.headerCard}>
        <CardContent style={styles.headerContent}>
          <View style={styles.headerTitleRow}>
            <Feather name="file-text" size={18} color="#0284C7" />
            <Text variant="titleMedium" style={styles.title} numberOfLines={1}>
              {activeFile.fileName}
            </Text>
          </View>
          <Text variant="caption" colorRole="muted">
            ID: {documentId} • {activeFile.mimeType}
          </Text>
        </CardContent>
      </Card>

      <View style={styles.previewBox} testID="document-preview-box">
        {privacyHidden ? <Text variant="bodyMedium" style={styles.pdfText} accessibilityLabel="Contenido protegido mientras la aplicación está en segundo plano" testID="document-privacy-overlay">Contenido protegido</Text> : activeFile.mimeType.startsWith('image/') ? (
          <Image source={{ uri: activeFile.fileUri }} style={styles.imagePreview} resizeMode="contain" accessibilityLabel={`Vista previa de ${activeFile.fileName}`} testID="document-image-preview" />
        ) : (
          <View style={styles.pdfFallback} testID="document-pdf-fallback">
            <Feather name="file" size={36} color="#0284C7" />
            <Text variant="bodyMedium" style={styles.pdfText}>Documento PDF Cifrado (privado)</Text>
          </View>
        )}
      </View>

      <View style={styles.actionsBar}>
        {onDelete && (
          <Button
            variant="outline"
            onPress={onDelete}
            accessibilityLabel="Eliminar documento del expediente"
            testID="document-delete-button"
          >
            Eliminar
          </Button>
        )}

        {onShare && (!privacyHidden || Platform.OS !== 'web') && (
          <Button
            variant="outline"
            onPress={onShare}
            accessibilityLabel={Platform.OS === 'web' ? 'Descargar documento privado' : 'Compartir de forma segura'}
            testID="document-share-button"
          >
            {Platform.OS === 'web' ? 'Descargar' : 'Compartir'}
          </Button>
        )}

        {onClose && (
          <Button
            variant="default"
            onPress={onClose}
            accessibilityLabel="Cerrar vista"
            testID="document-close-button"
          >
            Cerrar
          </Button>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 16,
    backgroundColor: '#0F172A',
  },
  headerCard: {
    backgroundColor: '#1E293B',
    borderColor: '#334155',
  },
  headerContent: {
    gap: 4,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stateIconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  title: {
    fontWeight: '700',
    color: '#F8FAFC',
  },
  previewBox: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: '#020617',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
  },
  pdfFallback: {
    alignItems: 'center',
    gap: 8,
  },
  pdfText: {
    color: '#94A3B8',
  },
  errorCard: {
    backgroundColor: '#1E293B',
    borderColor: '#334155',
    marginVertical: 'auto',
  },
  errorContent: {
    gap: 16,
  },
  actionsBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
});
