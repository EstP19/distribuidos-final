import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Button, Card, CardContent, Text, View } from '../../ui';
import { CanonicalDocumentPurpose, isCanonicalDocumentPurpose } from '../../modules/documents/document-contracts';

export interface GalleryDocumentItem {
  readonly id: string;
  readonly fileName: string;
  readonly purpose: CanonicalDocumentPurpose;
  readonly uploadedAt: string;
  readonly sizeBytes: number;
  readonly mimeType: string;
  readonly status: 'active' | 'processing' | 'quarantined' | 'failed' | 'expired';
}

export type GalleryLoadResult = Readonly<{ ok: true; documents: readonly GalleryDocumentItem[]; hasMore: boolean }> | Readonly<{ ok: false; code: 'NETWORK_ERROR' | 'NOT_AUTHORIZED' | 'REVOKED' | 'INVALID_RESPONSE'; message?: string }>;
export type GalleryLoader = (input: Readonly<{ childId: string; careSpaceId: string; cursor?: string; signal: AbortSignal }>) => Promise<GalleryLoadResult>;

export interface AttachmentGalleryScreenScreenProps {
  readonly childId?: string;
  readonly careSpaceId?: string;
  readonly childName?: string;
  readonly documents?: readonly GalleryDocumentItem[];
  readonly isLoading?: boolean;
  readonly loadDocuments?: GalleryLoader;
  readonly onRetry?: () => void;
  readonly onSelectDocument?: (documentId: string) => void;
  readonly onSelectDocumentItem?: (document: GalleryDocumentItem) => void;
  readonly onAddDocument?: () => void;
  readonly onLoadMore?: () => void;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const isSafeItem = (item: GalleryDocumentItem): boolean => Boolean(item && UUID.test(item.id) && typeof item.fileName === 'string' && item.fileName.length > 0 && item.fileName.length <= 256 && !/[\\/\u0000-\u001f]/u.test(item.fileName) && isCanonicalDocumentPurpose(item.purpose) && Number.isInteger(item.sizeBytes) && item.sizeBytes > 0 && item.sizeBytes <= 52_428_800 && typeof item.mimeType === 'string' && (item.mimeType.startsWith('image/') || item.mimeType === 'application/pdf') && Number.isFinite(Date.parse(item.uploadedAt)) && ['active', 'processing', 'quarantined', 'failed', 'expired'].includes(item.status));
const safeDocuments = (documents: readonly GalleryDocumentItem[] | undefined): readonly GalleryDocumentItem[] => (documents ?? []).filter(isSafeItem);

export const AttachmentGalleryScreenScreen: React.FC<AttachmentGalleryScreenScreenProps> = ({
  childId,
  careSpaceId,
  childName = 'niño seleccionado',
  documents,
  isLoading = false,
  loadDocuments,
  onRetry,
  onSelectDocument,
  onSelectDocumentItem,
  onAddDocument,
  onLoadMore,
}) => {
  const [loadedDocuments, setLoadedDocuments] = useState<readonly GalleryDocumentItem[]>(() => safeDocuments(documents));
  const [loading, setLoading] = useState(isLoading || Boolean(loadDocuments));
  const [failure, setFailure] = useState<string>();
  const [hasMore, setHasMore] = useState(false);
  const requestRef = useRef(0);

  useEffect(() => {
    if (!loadDocuments || !childId || !careSpaceId) return;
    const requestId = ++requestRef.current;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      void loadDocuments({ childId, careSpaceId, signal: controller.signal }).then((result) => {
        if (controller.signal.aborted || requestRef.current !== requestId) return;
        if (!result.ok) { setFailure(result.message ?? 'No se pudo cargar el expediente privado.'); setLoading(false); return; }
        setLoadedDocuments(safeDocuments(result.documents));
        setHasMore(result.hasMore);
        setFailure(undefined);
        setLoading(false);
      }).catch(() => {
        if (!controller.signal.aborted && requestRef.current === requestId) { setFailure('No se pudo cargar el expediente privado.'); setLoading(false); }
      });
    }, 0);
    return () => { clearTimeout(timer); controller.abort(); requestRef.current += 1; };
  }, [careSpaceId, childId, loadDocuments]);

  const getPurposeBadge = (p: CanonicalDocumentPurpose) => {
    switch (p) {
      case 'vaccine_record':
        return 'Vacunación';
      case 'clinical_attachment':
        return 'Adjunto clínico';
      case 'clinical_source':
        return 'Fuente clínica';
      case 'avatar':
        return 'Perfil';
      case 'generated_report':
        return 'Informe';
      default:
        return 'Adjunto';
    }
  };

  const visibleDocuments = safeDocuments(documents === undefined && !loadDocuments ? [] : documents === undefined ? loadedDocuments : documents);

  return (
    <ScrollView style={styles.container} testID="attachment-gallery-screen">
      <Card style={styles.headerCard}>
        <CardContent style={styles.headerContent}>
          <Text variant="titleMedium" style={styles.title}>
            Expediente de {childName}
          </Text>
          <Text variant="bodyMedium" colorRole="muted">
            Documentos y archivos adjuntos con cifrado privado.
          </Text>
        </CardContent>
      </Card>

      <View style={styles.actionsHeader}>
        <Text variant="bodyMedium" style={styles.subtitle}>
          Archivos Guardados ({visibleDocuments.length})
        </Text>
        {onAddDocument && (
          <Button
            variant="default"
            size="sm"
            onPress={onAddDocument}
            accessibilityLabel="Agregar nuevo documento"
            testID="gallery-add-button"
          >
            + Agregar
          </Button>
        )}
      </View>

      {isLoading || loading ? (
        <Card style={styles.stateCard} testID="gallery-loading">
          <CardContent style={styles.stateContent}>
            <Text variant="bodyMedium" colorRole="muted">
              Cargando documentos cifrados...
            </Text>
          </CardContent>
        </Card>
      ) : failure ? (
        <Card style={styles.stateCard} testID="gallery-error-state"><CardContent style={styles.stateContent}><Text variant="bodyMedium" colorRole="error">{failure}</Text>{(onRetry || loadDocuments) && <Button variant="outline" onPress={onRetry} accessibilityLabel="Reintentar carga de documentos" testID="gallery-retry-button">Reintentar</Button>}</CardContent></Card>
      ) : visibleDocuments.length === 0 ? (
        <Card style={styles.stateCard} testID="gallery-empty-state">
          <CardContent style={styles.stateContent}>
            <Text variant="bodyMedium" colorRole="muted">
              No hay documentos guardados para {childName}.
            </Text>
          </CardContent>
        </Card>
      ) : (
        <View style={styles.list}>
          {visibleDocuments.map((doc) => (
            <TouchableOpacity
              key={doc.id}
              onPress={() => { if (doc.status === 'active') { onSelectDocument?.(doc.id); onSelectDocumentItem?.(doc); } }}
              disabled={doc.status !== 'active'}
              accessibilityRole="button"
              accessibilityLabel={`Ver ${doc.fileName}`}
              style={styles.listItem}
              testID={`gallery-item-${doc.id}`}
            >
              <View style={styles.itemInfo}>
                <Text variant="bodyMedium" style={styles.fileName}>
                  {doc.fileName}
                </Text>
                <Text variant="caption" colorRole="muted">
                  Subido: {doc.uploadedAt} • {(doc.sizeBytes / 1024 / 1024).toFixed(1)} MB
                </Text>
              </View>
              <Text variant="caption" style={styles.badgeText}>
                {getPurposeBadge(doc.purpose)}
              </Text>
              {doc.status !== 'active' && <Text variant="caption" colorRole="muted">{doc.status === 'processing' ? 'Procesando' : doc.status === 'quarantined' ? 'En revisión' : doc.status === 'expired' ? 'Acceso vencido' : 'No disponible'}</Text>}
            </TouchableOpacity>
          ))}
          {hasMore && onLoadMore && <Button variant="outline" onPress={onLoadMore} accessibilityLabel="Cargar más documentos" testID="gallery-load-more-button">Cargar más</Button>}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#F8FAFC',
  },
  headerCard: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
    marginBottom: 16,
  },
  headerContent: {
    gap: 4,
  },
  title: {
    fontWeight: '700',
    color: '#0F172A',
  },
  actionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontWeight: '600',
    color: '#0F172A',
  },
  list: {
    gap: 10,
    marginBottom: 24,
  },
  listItem: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 56,
  },
  itemInfo: {
    gap: 4,
    flex: 1,
  },
  fileName: {
    fontWeight: '600',
    color: '#0F172A',
  },
  badgeText: {
    color: '#0284C7',
    fontWeight: '600',
  },
  stateCard: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
  },
  stateContent: {
    alignItems: 'center',
    padding: 24,
  },
});
