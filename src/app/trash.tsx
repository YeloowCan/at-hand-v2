import { useCallback, useEffect } from 'react';
import { View, Text, FlatList, Pressable, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { useDocumentStore } from '@/store/documentStore';
import EmptyState from '@/components/ui/EmptyState';
import DocumentCard from '@/components/document/DocumentCard';
import type { Document } from '@/features/document/types';
import { getPlatformIcon } from '@/utils/icons';

export default function TrashScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const deletedDocuments = useDocumentStore((state) => state.deletedDocuments);
  const isLoading = useDocumentStore((state) => state.isLoading);
  const loadDeletedDocuments = useDocumentStore((state) => state.loadDeletedDocuments);
  const restoreDocument = useDocumentStore((state) => state.restoreDocument);
  const permanentDeleteDocument = useDocumentStore((state) => state.permanentDeleteDocument);

  // Load deleted documents on mount
  useEffect(() => {
    loadDeletedDocuments();
  }, [loadDeletedDocuments]);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const handleRestore = useCallback(async (doc: Document) => {
    try {
      await restoreDocument(doc.id);
      Alert.alert('已恢复', `${doc.title} 已恢复到文档列表`);
    } catch (err) {
      Alert.alert('错误', '恢复失败，请重试');
    }
  }, [restoreDocument]);

  const handlePermanentDelete = useCallback(async (doc: Document) => {
    Alert.alert(
      '永久删除',
      '此操作不可撤销，文档将永远消失。',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: async () => {
            try {
              await permanentDeleteDocument(doc.id);
            } catch (err) {
              Alert.alert('错误', '删除失败，请重试');
            }
          },
        },
      ]
    );
  }, [permanentDeleteDocument]);

  const handleDocumentPress = useCallback((doc: Document) => {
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
          onPress: async () => {
            try {
              for (const doc of deletedDocuments) {
                await permanentDeleteDocument(doc.id);
              }
            } catch (err) {
              Alert.alert('错误', '部分文档删除失败');
            }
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
      icon="trash"
      title="回收站为空"
      description="删除的文档将出现在这里"
    />
  );

  if (isLoading && deletedDocuments.length === 0) {
    return (
      <View className="flex-1 bg-background items-center justify-center" style={{ paddingTop: insets.top }}>
        <ActivityIndicator size="large" color="#0056d2" />
        <Text className="text-on-surface-variant mt-4">加载中...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 bg-surface-container-lowest border-b border-outline-variant/10">
        <Pressable onPress={handleBack} className="p-2 mr-2">
          <SymbolView
            name={getPlatformIcon('arrowLeft')}
            type="hierarchical"
            tintColor="#2b3437"
            size={22}
          />
        </Pressable>
        <Text className="flex-1 text-lg font-semibold text-on-surface">回收站</Text>
        {deletedDocuments.length > 0 && (
          <Pressable onPress={handleClearAll} className="p-2">
            <Text className="text-base text-error font-medium">清空</Text>
          </Pressable>
        )}
      </View>

      {/* Info Banner */}
      {deletedDocuments.length > 0 && (
        <View className="bg-surface-container-lowest mx-4 mt-4 rounded-xl p-3 flex-row items-center">
          <SymbolView
            name={getPlatformIcon('info')}
            type="hierarchical"
            tintColor="#586064"
            size={18}
          />
          <Text className="text-sm text-on-surface-variant ml-2">
            点击文档可恢复或永久删除
          </Text>
        </View>
      )}

      {/* Document List */}
      <FlatList
        data={deletedDocuments}
        renderItem={renderDocument}
        keyExtractor={(item) => item.id}
        contentContainerClassName="p-4 flex-grow"
        ListEmptyComponent={renderEmpty}
      />
    </View>
  );
}