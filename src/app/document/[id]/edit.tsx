import { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { useDocumentStore } from '@/store/documentStore';
import Button from '@/components/ui/Button';
import CategoryChip from '@/components/ui/CategoryChip';
import type { Document, DocumentCategory } from '@/features/document/types';
import { getPlatformIcon } from '@/utils/icons';

const CATEGORIES: { value: DocumentCategory; label: string }[] = [
  { value: 'ID_CARD', label: '身份证' },
  { value: 'BANK_CARD', label: '银行卡' },
  { value: 'SOCIAL_SECURITY', label: '社保卡' },
  { value: 'DRIVER_LICENSE', label: '驾驶证' },
  { value: 'CONTRACT', label: '合同' },
  { value: 'ADDRESS', label: '地址' },
  { value: 'OTHER', label: '其他' },
];

export default function EditDocumentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [document, setDocument] = useState<Document | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<DocumentCategory>('OTHER');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const getDocument = useDocumentStore((state) => state.getDocument);
  const updateDocument = useDocumentStore((state) => state.updateDocument);

  // Load document on mount
  useEffect(() => {
    const loadDoc = async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        const doc = await getDocument(id);
        if (doc) {
          setDocument(doc);
          setTitle(doc.title);
          setContent(doc.content);
          setCategory(doc.category);
          setTags(doc.tags);
        }
      } catch (err) {
        console.error('[EditDocument] Failed to load:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadDoc();
  }, [id, getDocument]);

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
    } catch {
      Alert.alert('错误', '保存失败，请重试');
    } finally {
      setIsSaving(false);
    }
  }, [title, content, category, tags, document, updateDocument, router]);

  if (isLoading) {
    return (
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
        <View className="flex-row items-center px-4 py-3 bg-surface-container-lowest border-b border-outline-variant/10">
          <Pressable onPress={handleBack} className="p-2 mr-2">
            <SymbolView
              name={getPlatformIcon('chevronLeft')}
              type="hierarchical"
              tintColor="#2b3437"
              size={22}
            />
          </Pressable>
        </View>
        <View className="flex-1 justify-center items-center px-8">
          <ActivityIndicator size="large" color="#0056d2" />
        </View>
      </View>
    );
  }

  if (!document) {
    return (
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
        <View className="flex-row items-center px-4 py-3 bg-surface-container-lowest border-b border-outline-variant/10">
          <Pressable onPress={handleBack} className="p-2 mr-2">
            <SymbolView
              name={getPlatformIcon('chevronLeft')}
              type="hierarchical"
              tintColor="#2b3437"
              size={22}
            />
          </Pressable>
        </View>
        <View className="flex-1 justify-center items-center px-8">
          <Text className="text-base text-on-surface-variant">文档不存在或已被删除</Text>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View
        className="flex-row items-center px-4 pb-3 bg-surface-container-lowest border-b border-outline-variant/10"
        style={{ paddingTop: insets.top + 12 }}
      >
        <Pressable onPress={handleBack} className="p-2 mr-2">
          <SymbolView
            name={getPlatformIcon('chevronLeft')}
            type="hierarchical"
            tintColor="#2b3437"
            size={22}
          />
        </Pressable>
        <Text className="flex-1 text-lg font-semibold text-on-surface">编辑文档</Text>
        <Button
          title="保存"
          onPress={handleSave}
          loading={isSaving}
          disabled={!title.trim() || isSaving}
          size="sm"
        />
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="p-4"
        keyboardShouldPersistTaps="handled"
      >
        {/* Security Note */}
        <View className="bg-primary-container rounded-xl p-3 mb-6 flex-row items-center">
          <SymbolView
            name={getPlatformIcon('shield')}
            type="hierarchical"
            tintColor="#0056d2"
            size={18}
          />
          <Text className="text-sm text-primary ml-2">所有数据将本地加密存储</Text>
        </View>

        {/* Category Selector */}
        <View className="mb-6">
          <Text className="text-sm font-semibold text-on-surface-variant mb-2">分类</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="py-1"
          >
            {CATEGORIES.map((cat) => (
              <CategoryChip
                key={cat.value}
                category={cat.value}
                label={cat.label}
                selected={category === cat.value}
                onPress={() => setCategory(cat.value)}
              />
            ))}
          </ScrollView>
        </View>

        {/* Title Input */}
        <View className="mb-6">
          <Text className="text-sm font-semibold text-on-surface-variant mb-2">标题</Text>
          <TextInput
            className="bg-surface-container-high text-on-surface text-base px-4 py-3.5 rounded"
            placeholder="输入文档标题"
            placeholderTextColor="#586064"
            value={title}
            onChangeText={setTitle}
            maxLength={100}
          />
        </View>

        {/* Content Input */}
        <View className="mb-6">
          <Text className="text-sm font-semibold text-on-surface-variant mb-2">内容</Text>
          <TextInput
            className="bg-surface-container-high text-on-surface text-base px-4 py-3.5 rounded min-h-[150px]"
            placeholder="输入文档内容"
            placeholderTextColor="#586064"
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Tags Input */}
        <View className="mb-6">
          <Text className="text-sm font-semibold text-on-surface-variant mb-2">标签</Text>
          <View className="flex-row items-center gap-2">
            <TextInput
              className="flex-1 bg-surface-container-high text-on-surface text-base px-4 py-3.5 rounded"
              placeholder="输入标签后添加"
              placeholderTextColor="#586064"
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
            <View className="flex-row flex-wrap mt-3 gap-2">
              {tags.map((tag) => (
                <View
                  key={tag}
                  className="flex-row items-center bg-primary-fixed/50 rounded-full px-3 py-1.5 gap-1.5"
                >
                  <Text className="text-sm text-primary">{tag}</Text>
                  <Pressable
                    onPress={() => handleRemoveTag(tag)}
                    hitSlop={8}
                  >
                    <SymbolView
                      name={getPlatformIcon('close')}
                      type="hierarchical"
                      tintColor="#0056d2"
                      size={14}
                    />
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