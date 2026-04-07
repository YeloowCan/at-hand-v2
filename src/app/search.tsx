import { useState, useCallback } from 'react';
import { View, Text, TextInput, StyleSheet, Pressable, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUIStore } from '@/store/uiStore';
import { useDocumentStore } from '@/store/documentStore';
import EmptyState from '@/components/ui/EmptyState';
import DocumentCard from '@/components/document/DocumentCard';
import type { Document } from '@/features/document/types';

export default function SearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');

  const recentSearches = useUIStore((state) => state.recentSearches);
  const addRecentSearch = useUIStore((state) => state.addRecentSearch);
  const removeRecentSearch = useUIStore((state) => state.removeRecentSearch);
  const clearRecentSearches = useUIStore((state) => state.clearRecentSearches);

  const documents = useDocumentStore((state) => state.documents);
  const searchDocuments = useDocumentStore((state) => state.searchDocuments);

  const filteredDocuments = query.trim()
    ? searchDocuments(query)
    : [];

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
    if (query.trim()) {
      return (
        <EmptyState
          icon="🔍"
          title="未找到结果"
          description={`没有找到包含"${query}"的文档`}
        />
      );
    }
    return (
      <EmptyState
        icon="🔍"
        title="搜索文档"
        description="输入关键词搜索标题或内容"
      />
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <Text style={styles.backText}>←</Text>
        </Pressable>
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="搜索文档..."
            placeholderTextColor="#9CA3AF"
            value={query}
            onChangeText={handleSearch}
            autoFocus
            returnKeyType="search"
          />
          {query.length > 0 && (
            <Pressable onPress={handleClearQuery} style={styles.clearButton}>
              <Text style={styles.clearText}>✕</Text>
            </Pressable>
          )}
        </View>
        <Pressable onPress={handleBack} style={styles.cancelButton}>
          <Text style={styles.cancelText}>取消</Text>
        </Pressable>
      </View>

      {/* Recent Searches */}
      {!query.trim() && recentSearches.length > 0 && (
        <View style={styles.recentSection}>
          <View style={styles.recentHeader}>
            <Text style={styles.recentTitle}>最近搜索</Text>
            <Pressable onPress={clearRecentSearches}>
              <Text style={styles.clearAllText}>清除</Text>
            </Pressable>
          </View>
          <View style={styles.recentList}>
            {recentSearches.map((item, index) => (
              <Pressable
                key={`${item}-${index}`}
                style={styles.recentItem}
                onPress={() => setQuery(item)}
              >
                <Text style={styles.recentItemText}>{item}</Text>
                <Pressable
                  onPress={() => removeRecentSearch(item)}
                  hitSlop={8}
                >
                  <Text style={styles.removeText}>✕</Text>
                </Pressable>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      {/* Search Results */}
      {query.trim() ? (
        <FlatList
          data={filteredDocuments}
          renderItem={renderDocument}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={renderEmpty}
        />
      ) : (
        <View style={styles.hintContainer}>
          <EmptyState
            icon="📝"
            title="开始搜索"
            description="输入文档标题或内容中的关键词"
          />
        </View>
      )}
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
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    height: 40,
    fontSize: 16,
    color: '#1F2937',
  },
  clearButton: {
    padding: 4,
  },
  clearText: {
    fontSize: 16,
    color: '#9CA3AF',
  },
  cancelButton: {
    padding: 8,
    marginLeft: 8,
  },
  cancelText: {
    fontSize: 16,
    color: '#3B82F6',
  },
  recentSection: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  recentTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  clearAllText: {
    fontSize: 14,
    color: '#3B82F6',
  },
  recentList: {
    paddingHorizontal: 16,
  },
  recentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  recentItemText: {
    fontSize: 15,
    color: '#374151',
  },
  removeText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  listContent: {
    padding: 16,
    flexGrow: 1,
  },
  hintContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
});
