import { useCallback, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { useDocumentStore } from '@/store/documentStore';
import { useCategoryStore } from '@/store/categoryStore';
import DocumentCard from '@/components/document/DocumentCard';
import EmptyState from '@/components/ui/EmptyState';
import type { Document } from '@/features/document/types';
import { filterDocumentsByCategory } from '@/features/document/documentQueries';
import { getPlatformIcon } from '@/utils/icons';

export default function DocumentsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const documents = useDocumentStore((state) => state.documents);
  const isLoading = useDocumentStore((state) => state.isLoading);
  const loadDocuments = useDocumentStore((state) => state.loadDocuments);
  const categories = useCategoryStore((state) => state.categories);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const activeDocuments = useMemo(
    () => filterDocumentsByCategory(documents),
    [documents]
  );

  const categoryChips = useMemo(() => {
    const counts = new Map<string, number>();
    for (const d of documents) {
      if (d.isDeleted) continue;
      counts.set(d.category, (counts.get(d.category) ?? 0) + 1);
    }
    return [...categories]
      .sort((a, b) => a.order - b.order)
      .map((cat) => ({
        ...cat,
        count: counts.get(cat.id) ?? 0,
      }));
  }, [categories, documents]);

  const handleDocumentPress = useCallback(
    (doc: Document) => {
      router.push({ pathname: '/document/[id]', params: { id: doc.id } });
    },
    [router]
  );

  const handleSearch = useCallback(() => {
    router.push('/search');
  }, [router]);

  const renderDocument = useCallback(
    ({ item }: { item: Document }) => (
      <DocumentCard
        document={item}
        onPress={() => handleDocumentPress(item)}
      />
    ),
    [handleDocumentPress]
  );

  if (isLoading) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" color="#00e475" />
        <Text className="text-on-surface-variant mt-4">加载中...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 bg-surface-container-lowest">
        <View className="flex-row items-center gap-2">
          <SymbolView
            name={getPlatformIcon('document')}
            type="hierarchical"
            tintColor="#00e475"
            size={20}
          />
          <Text className="text-lg font-semibold text-on-surface">全部文档</Text>
          <Text className="text-sm text-on-surface-variant ml-1">
            ({activeDocuments.length})
          </Text>
        </View>
        <View className="flex-row items-center gap-2">
          <Pressable
            onPress={handleSearch}
            className="w-10 h-10 rounded items-center justify-center"
          >
            <SymbolView
              name={getPlatformIcon('search')}
              type="hierarchical"
              tintColor="#c6c6ca"
              size={22}
            />
          </Pressable>
        </View>
      </View>

      {/* Category Filter Chips */}
      <View className="px-4 py-3 bg-surface-container-lowest">
        <FlatList
          horizontal
          data={categoryChips}
          keyExtractor={(item) => item.id}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <View
              className="flex-row items-center bg-surface-container-high rounded px-3 py-1.5 mr-2"
            >
              <SymbolView
                name={getPlatformIcon(item.iconKey)}
                type="hierarchical"
                tintColor="#00e475"
                size={14}
              />
              <Text className="text-xs text-on-surface ml-1.5">{item.label}</Text>
              <Text className="text-xs text-on-surface-variant ml-1">({item.count})</Text>
            </View>
          )}
        />
      </View>

      {/* Document List */}
      <FlatList
        data={activeDocuments}
        renderItem={renderDocument}
        keyExtractor={(item) => item.id}
        contentContainerClassName="p-4 gap-2"
        ListEmptyComponent={
          <EmptyState
            icon="document"
            title="暂无文档"
            description="点击中间的按钮创建您的第一个安全文档"
          />
        }
      />
    </View>
  );
}
