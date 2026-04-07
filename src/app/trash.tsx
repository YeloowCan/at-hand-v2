import { useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDocumentStore } from '@/store/documentStore';
import EmptyState from '@/components/ui/EmptyState';
import DocumentCard from '@/components/document/DocumentCard';
import type { Document } from '@/features/document/types';

export default function TrashScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const deletedDocuments = useDocumentStore((state) => state.deletedDocuments);
  const restoreDocument = useDocumentStore((state) => state.restoreDocument);
  const permanentDeleteDocument = useDocumentStore((state) => state.permanentDeleteDocument);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const handleRestore = useCallback((doc: Document) => {
    restoreDocument(doc.id);
  }, [restoreDocument]);

  const handlePermanentDelete = useCallback((doc: Document) => {
    Alert.alert(
      '永久删除',
      '此操作不可撤销，文档将永远消失。',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: () => permanentDeleteDocument(doc.id),
        },
      ]
    );
  }, [permanentDeleteDocument]);

  const handleDocumentPress = useCallback((doc: Document) => {
    // Show action sheet for restore or permanent delete
    Alert.alert(
      doc.title,
      '选择操作',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '恢复',
          onPress: () => handleRestore(doc),
        },
        {
          text: '永久删除',
          style: 'destructive',
          onPress: () => handlePermanentDelete(doc),
        },
      ]
    );
  }, [handleRestore, handlePermanentDelete]);

  const handleClearAll = useCallback(() => {
    if (deletedDocuments.length === 0) return;

    Alert.alert(
      '清空回收站',
      `确定要永久删除所有 ${deletedDocuments.length} 个文档吗？此操作不可撤销。`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '清空全部',
          style: 'destructive',
          onPress: () => {
            deletedDocuments.forEach((doc) => {
              permanentDeleteDocument(doc.id);
            });
          },
        },
      ]
    );
  }, [deletedDocuments, permanentDeleteDocument]);

  const renderDocument = useCallback(({ item }: { item: Document }) => (
    <DocumentCard
      document={item}
      onPress={() => handleDocumentPress(item)}
      onLongPress={() => handlePermanentDelete(item)}
    />
  ), [handleDocumentPress, handlePermanentDelete]);

  const renderEmpty = () => (
    <EmptyState
      icon="🗑️"
      title="回收站为空"
      description="删除的文档将出现在这里"
    />
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <Text style={styles.backText}>←</Text>
        </Pressable>
        <Text style={styles.title}>回收站</Text>
        {deletedDocuments.length > 0 && (
          <Pressable onPress={handleClearAll} style={styles.clearButton}>
            <Text style={styles.clearText}>清空</Text>
          </Pressable>
        )}
      </View>

      {/* Document List */}
      <FlatList
        data={deletedDocuments}
        renderItem={renderDocument}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmpty}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  backText: {
    fontSize: 24,
    color: '#374151',
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  clearButton: {
    padding: 8,
  },
  clearText: {
    fontSize: 16,
    color: '#EF4444',
  },
  listContent: {
    padding: 16,
    flexGrow: 1,
  },
});
