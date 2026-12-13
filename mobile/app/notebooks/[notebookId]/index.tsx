import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { router, useLocalSearchParams } from 'expo-router';

import { AppButton } from '@/components/AppButton';
import { Notice } from '@/components/Notice';
import { colors } from '@/constants/theme';
import {
  deleteDocument,
  getErrorMessage,
  listDocuments,
  listNotebooks,
  uploadDocument,
} from '@/lib/api';
import type { DocumentSource, Notebook } from '@/types';

export default function NotebookDetailScreen() {
  const { notebookId } = useLocalSearchParams<{ notebookId: string }>();
  const [notebook, setNotebook] = useState<Notebook | null>(null);
  const [documents, setDocuments] = useState<DocumentSource[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadNotebook = useCallback(async () => {
    try {
      const [notebooks, sources] = await Promise.all([
        listNotebooks(),
        listDocuments(notebookId),
      ]);
      setError('');
      setNotebook(
        notebooks.find((item) => item.notebook_id === notebookId) ?? null,
      );
      setDocuments(sources);
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [notebookId]);

  useEffect(() => {
    let active = true;
    Promise.all([listNotebooks(), listDocuments(notebookId)])
      .then(([notebooks, sources]) => {
        if (!active) return;
        setNotebook(
          notebooks.find((item) => item.notebook_id === notebookId) ?? null,
        );
        setDocuments(sources);
      })
      .catch((loadError: unknown) => {
        if (active) setError(getErrorMessage(loadError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [notebookId]);

  const chooseAndUpload = async () => {
    setError('');
    setNotice('');
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/pdf',
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (result.canceled) return;

      const file = result.assets[0];
      if (!file.name.toLowerCase().endsWith('.pdf')) {
        setError('Choose a PDF to place on this desk.');
        return;
      }

      setUploading(true);
      const uploaded = await uploadDocument(notebookId, file);
      setNotice(
        `Placed ${uploaded.filename} on the desk (${uploaded.page_count} pages).`,
      );
      await loadNotebook();
    } catch (uploadError) {
      setError(getErrorMessage(uploadError));
    } finally {
      setUploading(false);
    }
  };

  const confirmDelete = (document: DocumentSource) => {
    Alert.alert(
      'Remove this PDF?',
      `Take "${document.filename}" off this source desk?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              setError('');
              try {
                await deleteDocument(notebookId, document.document_id);
                await loadNotebook();
              } catch (deleteError) {
                setError(getErrorMessage(deleteError));
              }
            })();
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator color={colors.accent} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void loadNotebook();
            }}
            tintColor={colors.accent}
          />
        }
      >
        <Pressable
          accessibilityRole="button"
          onPress={() => router.back()}
          style={styles.back}
        >
          <Text style={styles.backText}>‹  Study rooms</Text>
        </Pressable>
        <Text style={styles.eyebrow}>SOURCE DESK</Text>
        <Text style={styles.title}>{notebook?.name ?? 'Study room'}</Text>
        <Text style={styles.subtitle}>
          Add the PDFs you want to explore, then ask from their pages.
        </Text>

        {error ? <Notice message={error} /> : null}
        {notice ? <Notice kind="info" message={notice} /> : null}

        <AppButton
          label="+ Add a PDF"
          onPress={() => void chooseAndUpload()}
          loading={uploading}
          disabled={uploading}
        />
        <View style={styles.chatLink}>
          <AppButton
            label="Open the conversation"
            onPress={() =>
              router.push({
                pathname: '/notebooks/[notebookId]/chat',
                params: { notebookId },
              })
            }
            secondary
          />
        </View>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>Source trail</Text>
          <Text style={styles.count}>{documents.length}</Text>
        </View>

        {documents.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No PDFs on the desk yet</Text>
            <Text style={styles.emptyText}>
              Add a text-based PDF. Scanned pages without selectable text
              cannot be read yet.
            </Text>
          </View>
        ) : (
          documents.map((document) => (
            <View key={document.document_id} style={styles.sourceCard}>
              <View style={styles.pdfIcon}>
                <Text style={styles.pdfText}>PDF</Text>
              </View>
              <View style={styles.sourceDetails}>
                <Text numberOfLines={2} style={styles.filename}>
                  {document.filename}
                </Text>
                <Text style={styles.metadata}>
                  {document.page_count} pages · {document.chunk_count} sections
                </Text>
              </View>
              <Pressable
                accessibilityLabel={`Delete ${document.filename}`}
                accessibilityRole="button"
                onPress={() => confirmDelete(document)}
                style={styles.removeButton}
              >
                <Text style={styles.removeText}>Remove</Text>
              </Pressable>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    flex: 1,
  },
  loadingScreen: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: 'center',
  },
  content: {
    padding: 20,
    paddingTop: 56,
    paddingBottom: 40,
  },
  back: {
    alignSelf: 'flex-start',
    marginBottom: 26,
    paddingVertical: 6,
  },
  backText: {
    color: colors.accent,
    fontSize: 15,
    fontWeight: '600',
  },
  eyebrow: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.3,
  },
  title: {
    color: colors.text,
    fontSize: 32,
    fontWeight: '800',
    marginTop: 6,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 22,
    marginTop: 8,
  },
  chatLink: {
    marginTop: 10,
  },
  sectionHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 9,
    marginBottom: 13,
    marginTop: 29,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  count: {
    color: colors.muted,
    fontSize: 13,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 22,
    borderWidth: 1,
    padding: 22,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  emptyText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
  },
  sourceCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 10,
    padding: 15,
  },
  pdfIcon: {
    alignItems: 'center',
    backgroundColor: colors.accentLight,
    borderRadius: 14,
    height: 42,
    justifyContent: 'center',
    marginRight: 11,
    width: 45,
  },
  pdfText: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: '800',
  },
  sourceDetails: {
    flex: 1,
  },
  filename: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 19,
  },
  metadata: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 5,
  },
  removeButton: {
    paddingHorizontal: 8,
    paddingVertical: 9,
  },
  removeText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: '600',
  },
});
