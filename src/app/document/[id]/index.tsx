import { use, useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Alert,
  Share,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import { useDocumentStore } from '@/store/documentStore';
import Button from '@/components/ui/Button';
import CategoryChip from '@/components/ui/CategoryChip';
import type { Document, DocumentCategory } from '@/features/document/types';

const CATEGORY_MAP: Record<DocumentCategory, { label: string; icon: string }> = {
  ID_CARD: { label: '身份证', icon: '🪪' },
  BANK_CARD: { label: '银行卡', icon: '💳' },
  SOCIAL_SECURITY: { label: '社保卡', icon: '🏥' },
  DRIVER_LICENSE: { label: '驾驶证', icon: '🚗' },
  CONTRACT: { label: '合同', icon: '📄' },
  ADDRESS: { label: '地址', icon: '🏠' },
  OTHER: { label: '其他', icon: '📝' },
};

export default function DocumentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [copied, setCopied] = useState(false);
  const [showCopiedTip, setShowCopiedTip] = useState(false);

  const document = useDocumentStore((state) =>
    state.documents.find((d) => d.id === id)
  );
  const softDeleteDocument = useDocumentStore((state) => state.softDeleteDocument);
  const markAsUsed = useDocumentStore((state) => state.markAsUsed);
  const settings = useSettingsStore((state) => state.settings);

  useEffect(() => {
    if (document) {
      markAsUsed(document.id);
    }
  }, [document?.id]);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const handleEdit = useCallback(() => {
    router.push({ pathname: '/document/[id]/edit', params: { id } });
  }, [router, id]);

  const handleCopy = useCallback(async () => {
    if (!document) return;

    await Clipboard.setStringAsync(document.content);
    setCopied(true);
    setShowCopiedTip(true);

    setTimeout(() => {
      setShowCopiedTip(false);
    }, 2000);

    if (settings.clipboardAutoClear) {
      setTimeout(async () => {
        await Clipboard.setStringAsync('');
        setCopied(false);
      }, 30000);
    }
  }, [document, settings.clipboardAutoClear]);

  const handleShare = useCallback(async () => {
    if (!document) return;

    try {
      await Share.share({
        message: `${document.title}\n\n${document.content}`,
      });
    } catch (error) {
      // User cancelled or error
    }
  }, [document]);

  const handleDelete = useCallback(() => {
    if (!document) return;

    Alert.alert(
      '删除文档',
      '确定要将此文档移至回收站吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: () => {
            softDeleteDocument(document.id);
            router.back();
          },
        },
      ]
    );
  }, [document, softDeleteDocument, router]);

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

  const categoryInfo = CATEGORY_MAP[document.category];

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Copied Toast */}
      {showCopiedTip && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>已复制到剪贴板</Text>
        </View>
      )}

      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <Text style={styles.backText}>←</Text>
        </Pressable>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {document.title}
        </Text>
        <Pressable onPress={handleEdit} style={styles.editButton}>
          <Text style={styles.editText}>编辑</Text>
        </Pressable>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
      >
        {/* Category */}
        <View style={styles.categoryRow}>
          <CategoryChip
            category={document.category}
            label={categoryInfo.label}
            icon={categoryInfo.icon}
            selected={false}
          />
        </View>

        {/* Content Card */}
        <View style={styles.contentCard}>
          <Text style={styles.contentText}>{document.content}</Text>
        </View>

        {/* Tags */}
        {document.tags.length > 0 && (
          <View style={styles.tagsSection}>
            <Text style={styles.tagsTitle}>标签</Text>
            <View style={styles.tagList}>
              {document.tags.map((tag) => (
                <View key={tag} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Metadata */}
        <View style={styles.metadata}>
          <Text style={styles.metadataText}>
            创建时间：{new Date(document.createdAt).toLocaleDateString()}
          </Text>
          <Text style={styles.metadataText}>
            更新时间：{new Date(document.updatedAt).toLocaleDateString()}
          </Text>
          {document.lastUsedAt && (
            <Text style={styles.metadataText}>
              最近使用：{new Date(document.lastUsedAt).toLocaleDateString()}
            </Text>
          )}
        </View>
      </ScrollView>

      {/* Action Bar */}
      <View style={[styles.actionBar, { paddingBottom: insets.bottom + 12 }]}>
        <Button
          title={copied ? '已复制' : '复制内容'}
          onPress={handleCopy}
          variant={copied ? 'secondary' : 'primary'}
          style={styles.actionButton}
        />
        <Button
          title="分享"
          onPress={handleShare}
          variant="secondary"
          style={styles.actionButton}
        />
        <Button
          title="删除"
          onPress={handleDelete}
          variant="danger"
          style={styles.actionButton}
        />
      </View>
    </View>
  );
}

// Import useSettingsStore
import { useSettingsStore } from '@/store/settingsStore';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  toast: {
    position: 'absolute',
    top: 100,
    left: '50%',
    transform: [{ translateX: -60 }],
    backgroundColor: '#1F2937',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    zIndex: 100,
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 14,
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
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  editButton: {
    padding: 8,
  },
  editText: {
    fontSize: 16,
    color: '#3B82F6',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  categoryRow: {
    marginBottom: 16,
  },
  contentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
  },
  contentText: {
    fontSize: 16,
    color: '#1F2937',
    lineHeight: 24,
  },
  tagsSection: {
    marginBottom: 16,
  },
  tagsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  tagList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: '#EFF6FF',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  tagText: {
    fontSize: 14,
    color: '#3B82F6',
  },
  metadata: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  metadataText: {
    fontSize: 13,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  actionBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    gap: 12,
  },
  actionButton: {
    flex: 1,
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
