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
import DocumentCard from '@/components/document/DocumentCard';
import EmptyState from '@/components/ui/EmptyState';
import type { Document, DocumentCategory } from '@/features/document/types';
import { getPlatformIcon, type IconName } from '@/utils/icons';

const CATEGORIES: { value: DocumentCategory; label: string; iconKey: IconName; count?: number }[] = [
  { value: 'ID_CARD', label: '证件', iconKey: 'personBadgeKey', count: 0 },
  { value: 'BANK_CARD', label: '银行卡', iconKey: 'creditCard', count: 0 },
  { value: 'CONTRACT', label: '个人文档', iconKey: 'document', count: 0 },
  { value: 'OTHER', label: '密码', iconKey: 'key', count: 0 },
];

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

  const handleNewDocument = useCallback(() => {
    router.push('/new');
  }, [router]);

  const handleViewAll = useCallback(() => {
    router.push('/search');
  }, [router]);

  // Calculate category counts
  const categoryCounts = CATEGORIES.map((cat) => ({
    ...cat,
    count: documents.filter((d) => d.category === cat.value && !d.isDeleted).length,
  }));

  if (isLoading && !refreshing) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" color="#0056d2" />
        <Text className="text-on-surface-variant mt-4">加载中...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#0056d2" />
        }
      >
        {/* Header - Glass nav style */}
        <View
          className="flex-row items-center justify-between px-4 pb-3 border-b border-outline-variant/30"
          style={{ paddingTop: insets.top + 12 }}
        >
          <View className="flex-row items-center gap-3">
            <SymbolView
              name={getPlatformIcon('lockShield')}
              type="hierarchical"
              tintColor="#0056d2"
              size={24}
            />
            <Text className="text-lg font-semibold text-on-background">即取</Text>
          </View>
          <View className="flex-row items-center gap-2">
            <Pressable
              onPress={handleSearchPress}
              className="w-10 h-10 rounded-full items-center justify-center"
            >
              <SymbolView
                name={getPlatformIcon('search')}
                type="hierarchical"
                tintColor="#586064"
                size={22}
              />
            </Pressable>
            <View className="w-8 h-8 bg-primary-container rounded-full items-center justify-center">
              <Text className="text-sm font-semibold text-on-primary-container">我</Text>
            </View>
          </View>
        </View>

        {/* Security Status Card */}
        <Pressable className="mx-4 mt-4 bg-primary-container rounded-xl p-4">
          <View className="flex-row items-center">
            <View className="w-10 h-10 bg-primary rounded-full items-center justify-center mr-3">
              <SymbolView
                name={getPlatformIcon('checkmarkShield')}
                type="hierarchical"
                tintColor="#f8f7ff"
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
              tintColor="#abb3b7"
              size={20}
            />
          </View>
        </Pressable>

        {/* Categories Section */}
        <View className="px-4 mt-6">
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center gap-2">
              <SymbolView
                name={getPlatformIcon('grid')}
                type="hierarchical"
                tintColor="#586064"
                size={18}
              />
              <Text className="text-sm font-medium text-on-surface-variant">常用分类</Text>
            </View>
            <Pressable className="flex-row items-center gap-1">
              <SymbolView
                name={getPlatformIcon('filter')}
                type="hierarchical"
                tintColor="#0056d2"
                size={14}
              />
              <Text className="text-xs text-primary">管理分类</Text>
            </Pressable>
          </View>

          <View className="flex-row gap-3">
            {categoryCounts.map((cat) => (
              <Pressable
                key={cat.value}
                onPress={() => handleCategoryPress(cat.value)}
                className={`flex-1 rounded-xl p-3 items-center ${
                  selectedCategory === cat.value
                    ? 'bg-primary'
                    : 'bg-surface-container-lowest'
                }`}
                style={{
                  shadowColor: '#0056d2',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: selectedCategory === cat.value ? 0.15 : 0,
                  shadowRadius: 8,
                  elevation: selectedCategory === cat.value ? 4 : 0,
                }}
              >
                <View
                  className={`w-12 h-12 rounded-full items-center justify-center mb-2 ${
                    selectedCategory === cat.value
                      ? 'bg-on-primary/20'
                      : 'bg-surface-container-high'
                  }`}
                >
                  <SymbolView
                    name={getPlatformIcon(cat.iconKey)}
                    type="hierarchical"
                    tintColor={selectedCategory === cat.value ? '#f8f7ff' : '#0056d2'}
                    size={24}
                  />
                </View>
                <Text
                  className={`text-xs font-medium ${
                    selectedCategory === cat.value
                      ? 'text-on-primary'
                      : 'text-on-surface'
                  }`}
                >
                  {cat.label}
                </Text>
                <Text
                  className={`text-xs mt-0.5 ${
                    selectedCategory === cat.value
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
        <View className="px-4 mt-6">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-sm font-medium text-on-surface-variant">最近使用</Text>
            <Pressable onPress={handleViewAll}>
              <Text className="text-xs text-primary">查看全部</Text>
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

      {/* Bottom Navigation */}
      <View
        className="absolute bottom-0 left-0 right-0 bg-surface/85 border-t border-outline-variant/30"
        style={{ paddingBottom: insets.bottom }}
      >
        <View className="flex-row items-center justify-around h-16 relative">
          {/* FAB */}
          <Pressable
            onPress={handleNewDocument}
            className="absolute -top-6 left-1/2 w-14 h-14 rounded-full items-center justify-center"
            style={{
              backgroundColor: '#0056d2',
              transform: [{ translateX: -28 }],
              shadowColor: '#0056d2',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 6,
            }}
          >
            <SymbolView
              name={getPlatformIcon('plus')}
              type="hierarchical"
              tintColor="#f8f7ff"
              size={28}
            />
          </Pressable>

          {/* Nav items */}
          <Pressable className="flex-col items-center gap-1">
            <SymbolView
              name={getPlatformIcon('house')}
              type="hierarchical"
              tintColor="#0056d2"
              size={22}
            />
            <Text className="text-xs text-primary">首页</Text>
          </Pressable>
          <Pressable className="flex-col items-center gap-1">
            <SymbolView
              name={getPlatformIcon('grid')}
              type="hierarchical"
              tintColor="#586064"
              size={22}
            />
            <Text className="text-xs text-on-surface-variant">分类</Text>
          </Pressable>
          <View className="w-14" />
          <Pressable
            className="flex-col items-center gap-1"
            onPress={() => router.push('/search')}
          >
            <SymbolView
              name={getPlatformIcon('document')}
              type="hierarchical"
              tintColor="#586064"
              size={22}
            />
            <Text className="text-xs text-on-surface-variant">文档</Text>
          </Pressable>
          <Pressable
            className="flex-col items-center gap-1"
            onPress={() => router.push('/settings')}
          >
            <SymbolView
              name={getPlatformIcon('gear')}
              type="hierarchical"
              tintColor="#586064"
              size={22}
            />
            <Text className="text-xs text-on-surface-variant">设置</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}