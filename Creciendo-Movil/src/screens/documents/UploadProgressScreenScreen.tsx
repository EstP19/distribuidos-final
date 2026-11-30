import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Button, Card, CardContent, Text, View } from '../../ui';

export type UploadStateStatus = 'idle' | 'requesting_ticket' | 'uploading' | 'completed' | 'error' | 'cancelled' | 'stale' | 'offline' | 'unauthorized' | 'revoked';
export type UploadOperationCode = 'CANCELLED' | 'UPLOAD_FAILED' | 'EXPIRED_TICKET' | 'INVALID_INPUT' | 'NETWORK_ERROR' | 'SERVICE_UNAVAILABLE' | 'NOT_AUTHORIZED' | 'REVOKED';
export interface UploadProgress { readonly bytesUploaded: number; readonly totalBytes: number; readonly percentage: number }
export type UploadOperationResult = Readonly<{ ok: true; documentId: string }> | Readonly<{ ok: false; code: UploadOperationCode; message?: string }>;
export type UploadOperation = (input: Readonly<{ signal: AbortSignal; onProgress: (progress: UploadProgress) => void }>) => Promise<UploadOperationResult>;

export interface UploadProgressScreenScreenProps {
  readonly fileName?: string;
  readonly initialProgress?: number;
  readonly initialStatus?: UploadStateStatus;
  readonly upload?: UploadOperation;
  readonly onCancelUpload?: () => void;
  readonly onRetryUpload?: () => void;
  readonly onDone?: () => void;
}

const clampProgress = (progress: UploadProgress): UploadProgress | null => {
  if (!Number.isFinite(progress.bytesUploaded) || !Number.isFinite(progress.totalBytes) || progress.totalBytes <= 0) return null;
  const bytesUploaded = Math.min(Math.max(progress.bytesUploaded, 0), progress.totalBytes);
  return { bytesUploaded, totalBytes: progress.totalBytes, percentage: Math.min(100, Math.max(0, Math.round((bytesUploaded / progress.totalBytes) * 100))) };
};

const statusForError = (code: UploadOperationCode): UploadStateStatus => {
  if (code === 'CANCELLED') return 'cancelled';
  if (code === 'EXPIRED_TICKET') return 'stale';
  if (code === 'NETWORK_ERROR' || code === 'SERVICE_UNAVAILABLE') return 'offline';
  if (code === 'NOT_AUTHORIZED') return 'unauthorized';
  if (code === 'REVOKED') return 'revoked';
  return 'error';
};

const errorMessage = (code: UploadOperationCode, message?: string): string => {
  if (message?.trim()) return message;
  if (code === 'EXPIRED_TICKET') return 'El permiso de subida venció. Reintenta para solicitar uno nuevo.';
  if (code === 'NETWORK_ERROR' || code === 'SERVICE_UNAVAILABLE') return 'No hay conexión con el servicio. El archivo no fue guardado.';
  if (code === 'NOT_AUTHORIZED' || code === 'REVOKED') return 'No tienes permiso para guardar este archivo en el espacio seleccionado.';
  if (code === 'CANCELLED') return 'La transferencia fue cancelada. Ningún archivo fue guardado.';
  return 'Ocurrió un error al subir el archivo. Intenta de nuevo.';
};

export const UploadProgressScreenScreen: React.FC<UploadProgressScreenScreenProps> = ({
  fileName = 'Archivo seleccionado',
  initialProgress = 0,
  initialStatus = 'idle',
  upload,
  onCancelUpload,
  onRetryUpload,
  onDone,
}) => {
  const [progress, setProgress] = useState<number>(Math.min(100, Math.max(0, Math.round(initialProgress))));
  const [status, setStatus] = useState<UploadStateStatus>(initialStatus);
  const [failureMessage, setFailureMessage] = useState<string | undefined>();
  const controllerRef = useRef<AbortController | null>(null);
  const runningRef = useRef(false);
  const attemptRef = useRef(0);
  const mountedRef = useRef(true);

  const runUpload = useCallback(async () => {
    if (!upload || runningRef.current) return;
    runningRef.current = true;
    const attempt = ++attemptRef.current;
    const controller = new AbortController();
    controllerRef.current = controller;
    setFailureMessage(undefined);
    setProgress(0);
    setStatus('requesting_ticket');
    try {
      const result = await upload({
        signal: controller.signal,
        onProgress: (nextProgress) => {
          const safeProgress = clampProgress(nextProgress);
          if (safeProgress && mountedRef.current && attemptRef.current === attempt && !controller.signal.aborted) {
            setProgress(safeProgress.percentage);
            setStatus('uploading');
          }
        },
      });
      if (!mountedRef.current || attemptRef.current !== attempt) return;
      if (result.ok) {
        setProgress(100);
        setStatus('completed');
      } else {
        setFailureMessage(errorMessage(result.code, result.message));
        setStatus(statusForError(result.code));
      }
    } catch {
      if (mountedRef.current && attemptRef.current === attempt && !controller.signal.aborted) {
        setFailureMessage(errorMessage('UPLOAD_FAILED'));
        setStatus('error');
      }
    } finally {
      if (attemptRef.current === attempt) {
        runningRef.current = false;
        controllerRef.current = null;
      }
    }
  }, [upload]);

  useEffect(() => {
    mountedRef.current = true;
    const startTimer = upload && initialStatus === 'idle' ? setTimeout(() => { void runUpload(); }, 0) : undefined;
    return () => {
      if (startTimer) clearTimeout(startTimer);
      mountedRef.current = false;
      attemptRef.current += 1;
      controllerRef.current?.abort();
      controllerRef.current = null;
      runningRef.current = false;
    };
  }, [initialStatus, runUpload, upload]);

  const handleCancel = () => {
    attemptRef.current += 1;
    controllerRef.current?.abort();
    controllerRef.current = null;
    runningRef.current = false;
    setStatus('cancelled');
    setFailureMessage(undefined);
    onCancelUpload?.();
  };

  const handleRetry = () => {
    if (runningRef.current) return;
    onRetryUpload?.();
    if (upload) void runUpload();
    else {
      setFailureMessage(undefined);
      setProgress(0);
      setStatus('uploading');
    }
  };

  const isTransferring = status === 'requesting_ticket' || status === 'uploading';
  const isFailure = status === 'error' || status === 'stale' || status === 'offline' || status === 'unauthorized' || status === 'revoked';
  const title = status === 'requesting_ticket' ? 'Preparando subida...' : status === 'uploading' ? 'Subiendo documento...' : status === 'completed' ? '¡Subida exitosa!' : status === 'cancelled' ? 'Subida cancelada' : isFailure ? 'No se pudo subir' : 'Subida de documento';

  return (
    <View style={styles.container} testID="upload-progress-screen">
      <Card style={styles.card}>
        <CardContent style={styles.content}>
          <Text variant="titleMedium" style={styles.title}>{title}</Text>

          <View style={styles.fileNameRow}>
            <Feather name="file-text" size={15} color="#64748B" />
            <Text variant="bodyMedium" colorRole="muted">
              {fileName}
            </Text>
          </View>

          {isTransferring && (
            <View style={styles.progressSection} testID="upload-progress-section">
              <View style={styles.progressBarTrack} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: progress }}>
                <View style={[styles.progressBarFill, { width: `${progress}%` }]} testID="progress-fill" />
              </View>
              <Text variant="caption" colorRole="muted" style={styles.percentageText}>
                {progress}% completado
              </Text>
            </View>
          )}

          {status === 'completed' && (
            <View style={styles.statusBoxSuccess} testID="upload-success-box">
              <Text variant="bodyMedium" colorRole="action">
                ✓ El archivo se guardó correctamente en el expediente cifrado.
              </Text>
            </View>
          )}

          {isFailure && <View style={styles.statusBoxError} testID="upload-error-box" accessibilityRole="alert"><Text variant="bodyMedium" colorRole="error">{failureMessage}</Text></View>}

          {status === 'cancelled' && (
            <View style={styles.statusBoxCancelled} testID="upload-cancelled-box">
              <Text variant="bodyMedium" colorRole="muted">
                La transferencia fue cancelada. Ningún archivo fue guardado.
              </Text>
            </View>
          )}
        </CardContent>
      </Card>

      <View style={styles.actionsBar}>
        {isTransferring && onCancelUpload && (
          <Button
            variant="outline"
            onPress={handleCancel}
            accessibilityLabel="Cancelar la subida del documento"
            testID="upload-cancel-button"
            >
            Cancelar transferencia
          </Button>
        )}

        {isFailure && (
          <Button
            variant="default"
            onPress={handleRetry}
            accessibilityLabel="Reintentar la subida del documento"
            testID="upload-retry-button"
          >
            Reintentar
          </Button>
        )}

        {(status === 'completed' || status === 'cancelled') && onDone && (
          <Button
            variant="default"
            onPress={onDone}
            accessibilityLabel="Finalizar"
            testID="upload-done-button"
          >
            Continuar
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
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
  },
  content: {
    gap: 16,
  },
  title: {
    fontWeight: '700',
    color: '#0F172A',
  },
  fileNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  progressSection: {
    gap: 8,
  },
  progressBarTrack: {
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#38BDF8',
    borderRadius: 5,
  },
  percentageText: {
    textAlign: 'right',
  },
  statusBoxSuccess: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#F0FDF4',
  },
  statusBoxError: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#FEF2F2',
  },
  statusBoxCancelled: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
  },
  actionsBar: {
    alignItems: 'center',
  },
});
