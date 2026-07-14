import { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { useDocumentStore } from '@/store/documentStore';
import { useUIStore } from '@/store/uiStore';
import { useCategoryStore } from '@/store/categoryStore';
import DocumentCard from '@/components/document/DocumentCard';
import EmptyState from '@/components/ui/EmptyState';
import type { Document, DocumentCategory } from '@/features/document/types';
import { getPlatformIcon } from '@/utils/icons';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const [filteredDocs, setFilteredDocs] = useState<Document[]>([]);

  const documents = useDocumentStore((state) => state.documents);
  const isLoading = useDocumentStore((state) => state.isLoading);
  const loadDocuments = useDocumentStore((state) => state.loadDocuments);
  const listDocuments = useDocumentStore((state) => state.listDocuments);
  const selectedCategory = useUIStore((state) => state.selectedCategory);
  const setSelectedCategory = useUIStore((state) => state.setSelectedCategory);
  const categories = useCategoryStore((state) => state.categories);

  // Load documents on mount
  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  // Filter documents by category
  useEffect(() => {
    const filterDocs = async () => {
      const docs = await listDocuments(
        selectedCategory ? (selectedCategory as DocumentCategory) : undefined
      );
      setFilteredDocs(docs);
    };
    filterDocs();
  }, [selectedCategory, documents, listDocuments]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadDocuments();
    setRefreshing(false);
  }, [loadDocuments]);

  const handleSearchPress = useCallback(() => {
    router.push('/search');
  }, [router]);

  const handleDocumentPress = useCallback(
    (doc: Document) => {
      router.push({ pathname: '/document/[id]', params: { id: doc.id } });
    },
    [router]
  );

  const handleCategoryPress = useCallback(
    (category: string) => {
      if (selectedCategory === category) {
        setSelectedCategory(null);
      } else {
        setSelectedCategory(category);
      }
    },
    [selectedCategory, setSelectedCategory]
  );

  const handleViewAll = useCallback(() => {
    router.push('/search');
  }, [router]);

  // Calculate category counts from store categories
  const categoryCounts = categories
    .sort((a, b) => a.order - b.order)
    .map((cat) => ({
      ...cat,
      count: documents.filter((d) => d.category === cat.id && !d.isDeleted).length,
    }));

  if (isLoading && !refreshing) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" color="#00e475" />
        <Text className="text-on-surface-variant mt-4">加载中...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#00e475" />
        }
      >
        {/* Header */}
        <View
          className="flex-row items-center justify-between px-4 pb-3"
          style={{ paddingTop: insets.top + 12 }}
        >
          <View className="flex-row items-center gap-3">
            <SymbolView
              name={getPlatformIcon('lockShield')}
              type="hierarchical"
              tintColor="#00e475"
              size={24}
            />
            <Text className="text-lg font-semibold text-on-background">即取</Text>
          </View>
          <View className="flex-row items-center gap-2">
            <Pressable
              onPress={handleSearchPress}
              className="w-10 h-10 rounded items-center justify-center"
            >
              <SymbolView
                name={getPlatformIcon('search')}
                type="hierarchical"
                tintColor="#c6c6ca"
                size={22}
              />
            </Pressable>
            <View className="w-8 h-8 bg-primary-container rounded items-center justify-center">
              <Text className="text-sm font-semibold text-on-primary-container">我</Text>
            </View>
          </View>
        </View>

        {/* Security Status Card */}
        <Pressable className="mx-4 mt-4 bg-primary-container rounded p-4">
          <View className="flex-row items-center">
            <View className="w-10 h-10 bg-primary rounded items-center justify-center mr-3">
              <SymbolView
                name={getPlatformIcon('checkmarkShield')}
                type="hierarchical"
                tintColor="#00210b"
                size={20}
              />
            </View>
            <View className="flex-1">
              <Text className="text-sm font-semibold text-primary">
                本地加密已开启
              </Text>
              <Text className="text-xs text-on-surface-variant mt-0.5">
                您的数据仅存储于此设备
              </Text>
            </View>
            <SymbolView
              name={getPlatformIcon('chevronRight')}
              type="hierarchical"
              tintColor="#8f9094"
              size={20}
            />
          </View>
        </Pressable>

        {/* Categories Section */}
        <View className="px-4 mt-6">
          <View className="flex-row items-center gap-2 mb-3">
            <SymbolView
              name={getPlatformIcon('grid')}
              type="hierarchical"
              tintColor="#c6c6ca"
              size={18}
            />
            <Text className="text-sm font-medium text-on-surface-variant">常用分类</Text>
          </View>

          <View className="flex-row gap-3">
            {categoryCounts.map((cat) => (
              <Pressable
                key={cat.id}
                onPress={() => handleCategoryPress(cat.id)}
                className={`flex-1 rounded p-3 items-center ${
                  selectedCategory === cat.id
                    ? 'bg-primary'
                    : 'bg-surface-container-low'
                }`}
                style={{
                  shadowColor: '#00e475',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: selectedCategory === cat.id ? 0.15 : 0,
                  shadowRadius: 8,
                  elevation: selectedCategory === cat.id ? 4 : 0,
                }}
              >
                <View
                  className={`w-12 h-12 rounded items-center justify-center mb-2 ${
                    selectedCategory === cat.id
                      ? 'bg-on-primary/20'
                      : 'bg-surface-container-high'
                  }`}
                >
                  <SymbolView
                    name={getPlatformIcon(cat.iconKey)}
                    type="hierarchical"
                    tintColor={selectedCategory === cat.id ? '#00210b' : '#00e475'}
                    size={24}
                  />
                </View>
                <Text
                  className={`text-xs font-medium ${
                    selectedCategory === cat.id
                      ? 'text-on-primary'
                      : 'text-on-surface'
                  }`}
                >
                  {cat.label}
                </Text>
                <Text
                  className={`text-xs mt-0.5 ${
                    selectedCategory === cat.id
                      ? 'text-on-primary/70'
                      : 'text-on-surface-variant'
                  }`}
                >
                  {cat.count} 件
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Recent Documents Section */}
        <View className="px-4 mt-6 pb-6">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-sm font-medium text-on-surface-variant">最近使用</Text>
            <Pressable onPress={handleViewAll}>
              <Text className="text-xs text-tertiary">查看全部</Text>
            </Pressable>
          </View>

          {filteredDocs.length === 0 ? (
            <EmptyState
              icon="folder"
              title="暂无文档"
              description="点击右下角按钮创建您的第一个安全文档"
            />
          ) : (
            <View className="gap-2">
              {filteredDocs.slice(0, 10).map((item) => (
                <DocumentCard
                  key={item.id}
                  document={item}
                  onPress={() => handleDocumentPress(item)}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
