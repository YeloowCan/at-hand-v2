import { use, useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDocumentStore } from '@/store/documentStore';
import Button from '@/components/ui/Button';
import CategoryChip from '@/components/ui/CategoryChip';
import type { DocumentCategory } from '@/features/document/types';

const CATEGORIES: { value: DocumentCategory; label: string; icon: string }[] = [
  { value: 'ID_CARD', label: '身份证', icon: '🪪' },
  { value: 'BANK_CARD', label: '银行卡', icon: '💳' },
  { value: 'SOCIAL_SECURITY', label: '社保卡', icon: '🏥' },
  { value: 'DRIVER_LICENSE', label: '驾驶证', icon: '🚗' },
  { value: 'CONTRACT', label: '合同', icon: '📄' },
  { value: 'ADDRESS', label: '地址', icon: '🏠' },
  { value: 'OTHER', label: '其他', icon: '📝' },
];

export default function EditDocumentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const document = useDocumentStore((state) =>
    state.documents.find((d) => d.id === id)
  );
  const updateDocument = useDocumentStore((state) => state.updateDocument);

  const [title, setTitle] = useState(document?.title || '');
  const [content, setContent] = useState(document?.content || '');
  const [category, setCategory] = useState<DocumentCategory>(
    document?.category || 'OTHER'
  );
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>(document?.tags || []);
  const [isSaving, setIsSaving] = useState(false);

  const handleBack = useCallback(() => {
    const hasChanges =
      title !== (document?.title || '') ||
      content !== (document?.content || '') ||
      category !== (document?.category || 'OTHER') ||
      JSON.stringify(tags) !== JSON.stringify(document?.tags || []);

    if (hasChanges) {
      Alert.alert(
        '放弃修改',
        '确定要放弃修改吗？',
        [
          { text: '继续编辑', style: 'cancel' },
          { text: '放弃', style: 'destructive', onPress: () => router.back() },
        ]
      );
    } else {
      router.back();
    }
  }, [router, title, content, category, tags, document]);

  const handleAddTag = useCallback(() => {
    const trimmed = tagInput.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags((prev) => [...prev, trimmed]);
      setTagInput('');
    }
  }, [tagInput, tags]);

  const handleRemoveTag = useCallback((tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  }, []);

  const handleSave = useCallback(async () => {
    if (!title.trim()) {
      Alert.alert('错误', '请输入文档标题');
      return;
    }

    if (!document) return;

    setIsSaving(true);
    try {
      await updateDocument(document.id, {
        title: title.trim(),
        content: content.trim(),
        category,
        tags,
        updatedAt: Date.now(),
      });

      router.back();
    } catch (error) {
      Alert.alert('错误', '保存失败，请重试');
    } finally {
      setIsSaving(false);
    }
  }, [title, content, category, tags, document, updateDocument, router]);

  if (!document) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Pressable onPress={handleBack} style={styles.backButton}>
            <Text style={styles.backText}>←</Text>
          </Pressable>
        </View>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>文档不存在或已被删除</Text>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <Text style={styles.backText}>←</Text>
        </Pressable>
        <Text style={styles.headerTitle}>编辑文档</Text>
        <Button
          title="保存"
          onPress={handleSave}
          loading={isSaving}
          disabled={!title.trim() || isSaving}
          size="sm"
        />
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
      >
        {/* Category Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>分类</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryList}
          >
            {CATEGORIES.map((cat) => (
              <CategoryChip
                key={cat.value}
                category={cat.value}
                label={cat.label}
                icon={cat.icon}
                selected={category === cat.value}
                onPress={() => setCategory(cat.value)}
              />
            ))}
          </ScrollView>
        </View>

        {/* Title Input */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>标题</Text>
          <TextInput
            style={styles.titleInput}
            placeholder="输入文档标题"
            placeholderTextColor="#9CA3AF"
            value={title}
            onChangeText={setTitle}
            maxLength={100}
          />
        </View>

        {/* Content Input */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>内容</Text>
          <TextInput
            style={styles.contentInput}
            placeholder="输入文档内容"
            placeholderTextColor="#9CA3AF"
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Tags Input */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>标签</Text>
          <View style={styles.tagInputRow}>
            <TextInput
              style={styles.tagInput}
              placeholder="输入标签后添加"
              placeholderTextColor="#9CA3AF"
              value={tagInput}
              onChangeText={setTagInput}
              onSubmitEditing={handleAddTag}
              returnKeyType="done"
            />
            <Button
              title="添加"
              onPress={handleAddTag}
              disabled={!tagInput.trim()}
              size="sm"
              variant="secondary"
            />
          </View>
          {tags.length > 0 && (
            <View style={styles.tagList}>
              {tags.map((tag) => (
                <View key={tag} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                  <Pressable
                    onPress={() => handleRemoveTag(tag)}
                    hitSlop={8}
                  >
                    <Text style={styles.tagRemove}>✕</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
    paddingBottom: 12,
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
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  categoryList: {
    paddingVertical: 4,
  },
  titleInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1F2937',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  contentInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1F2937',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    minHeight: 150,
  },
  tagInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tagInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1F2937',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  tagList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
    gap: 8,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
  },
  tagText: {
    fontSize: 14,
    color: '#3B82F6',
  },
  tagRemove: {
    fontSize: 12,
    color: '#93C5FD',
  },
  notFound: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notFoundText: {
    fontSize: 16,
    color: '#6B7280',
  },
});
