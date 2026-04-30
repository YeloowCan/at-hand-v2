import { useState, useCallback, useEffect } from 'react';
import { View, Text, TextInput, Pressable, FlatList, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { useUIStore } from '@/store/uiStore';
import { useDocumentStore } from '@/store/documentStore';
import EmptyState from '@/components/ui/EmptyState';
import DocumentCard from '@/components/document/DocumentCard';
import type { Document } from '@/features/document/types';
import { getPlatformIcon } from '@/utils/icons';

export default function SearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Document[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const recentSearches = useUIStore((state) => state.recentSearches);
  const addRecentSearch = useUIStore((state) => state.addRecentSearch);
  const removeRecentSearch = useUIStore((state) => state.removeRecentSearch);
  const clearRecentSearches = useUIStore((state) => state.clearRecentSearches);

  const searchDocuments = useDocumentStore((state) => state.searchDocuments);

  // Perform search when query changes
  useEffect(() => {
    const performSearch = async () => {
      if (!query.trim()) {
        setSearchResults([]);
        return;
      }

      setIsSearching(true);
      try {
        const results = await searchDocuments(query);
        setSearchResults(results);
      } catch (err) {
        console.error('[Search] Failed:', err);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    };

    // Debounce search
    const timer = setTimeout(performSearch, 200);
    return () => clearTimeout(timer);
  }, [query, searchDocuments]);

  const handleSearch = useCallback((text: string) => {
    setQuery(text);
    if (text.trim()) {
      addRecentSearch(text.trim());
    }
  }, [addRecentSearch]);

  const handleClearQuery = useCallback(() => {
    setQuery('');
  }, []);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const handleDocumentPress = useCallback((doc: Document) => {
    router.push({ pathname: '/document/[id]', params: { id: doc.id } });
  }, [router]);

  const renderDocument = useCallback(({ item }: { item: Document }) => (
    <DocumentCard document={item} onPress={() => handleDocumentPress(item)} />
  ), [handleDocumentPress]);

  const renderEmpty = () => {
    if (isSearching) {
      return (
        <View className="flex-1 justify-center items-center py-8">
          <ActivityIndicator size="large" color="#0056d2" />
        </View>
      );
    }
    if (query.trim()) {
      return (
        <EmptyState
          icon="search"
          title="未找到结果"
          description={`没有找到包含"${query}"的文档`}
        />
      );
    }
    return (
      <EmptyState
        icon="search"
        title="搜索文档"
        description="输入关键词搜索标题或内容"
      />
    );
  };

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
        <View className="flex-1 flex-row items-center bg-surface-container-low rounded px-3">
          <SymbolView
            name={getPlatformIcon('search')}
            type="hierarchical"
            tintColor="#586064"
            size={18}
          />
          <TextInput
            className="flex-1 h-10 text-base text-on-surface ml-2"
            placeholder="搜索文档..."
            placeholderTextColor="#586064"
            value={query}
            onChangeText={handleSearch}
            autoFocus
            returnKeyType="search"
          />
          {query.length > 0 && (
            <Pressable onPress={handleClearQuery} className="p-1">
              <SymbolView
                name={getPlatformIcon('close')}
                type="hierarchical"
                tintColor="#abb3b7"
                size={18}
              />
            </Pressable>
          )}
        </View>
        <Pressable onPress={handleBack} className="p-2 ml-2">
          <Text className="text-base text-primary font-medium">取消</Text>
        </Pressable>
      </View>

      {/* Recent Searches */}
      {!query.trim() && recentSearches.length > 0 && (
        <View className="bg-surface-container-lowest py-3">
          <View className="flex-row justify-between items-center px-4 mb-2">
            <Text className="text-sm font-semibold text-on-surface-variant">
              最近搜索
            </Text>
            <Pressable onPress={clearRecentSearches}>
              <Text className="text-sm text-primary">清除</Text>
            </Pressable>
          </View>
          <View className="px-4">
            {recentSearches.map((item, index) => (
              <Pressable
                key={`${item}-${index}`}
                className="flex-row justify-between items-center py-2.5 border-b border-outline-variant/10"
                onPress={() => setQuery(item)}
              >
                <Text className="text-base text-on-surface">{item}</Text>
                <Pressable
                  onPress={() => removeRecentSearch(item)}
                  hitSlop={8}
                >
                  <SymbolView
                    name={getPlatformIcon('close')}
                    type="hierarchical"
                    tintColor="#abb3b7"
                    size={16}
                  />
                </Pressable>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      {/* Search Results */}
      {query.trim() ? (
        <FlatList
          data={searchResults}
          renderItem={renderDocument}
          keyExtractor={(item) => item.id}
          contentContainerClassName="p-4 flex-grow"
          ListEmptyComponent={renderEmpty}
        />
      ) : (
        <View className="flex-1 justify-center items-center p-8">
          <EmptyState
            icon="document"
            title="开始搜索"
            description="输入文档标题或内容中的关键词"
          />
        </View>
      )}
    </View>
  );
}