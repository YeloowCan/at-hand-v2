import { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Alert,
  Share,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import * as Clipboard from 'expo-clipboard';
import { useDocumentStore } from '@/store/documentStore';
import { useSettingsStore } from '@/store/settingsStore';
import Button from '@/components/ui/Button';
import type { DocumentCategory } from '@/features/document/types';

const CATEGORY_MAP: Record<DocumentCategory, { label: string; icon: string }> = {
  ID_CARD: { label: '身份证', icon: 'person.badge.key.fill' },
  BANK_CARD: { label: '银行卡', icon: 'creditcard.fill' },
  SOCIAL_SECURITY: { label: '社保卡', icon: 'cross.case.fill' },
  DRIVER_LICENSE: { label: '驾驶证', icon: 'car.fill' },
  CONTRACT: { label: '合同', icon: 'doc.text.fill' },
  ADDRESS: { label: '地址', icon: 'house.fill' },
  OTHER: { label: '其他', icon: 'key.fill' },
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
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
        <View className="flex-row items-center px-4 py-3 bg-surface-container-lowest border-b border-outline-variant/10">
          <Pressable onPress={handleBack} className="p-2 mr-2">
            <SymbolView
              name="chevron.left"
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

  const categoryInfo = CATEGORY_MAP[document.category];

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      {/* Copied Toast */}
      {showCopiedTip && (
        <View className="absolute top-20 left-0 right-0 items-center z-50">
          <View className="bg-primary px-5 py-2.5 rounded-full">
            <Text className="text-on-primary text-sm font-medium">已复制到剪贴板</Text>
          </View>
        </View>
      )}

      {/* Header */}
      <View className="flex-row items-center px-4 py-3 bg-surface-container-lowest border-b border-outline-variant/10">
        <Pressable onPress={handleBack} className="p-2 mr-2">
          <SymbolView
            name="chevron.left"
            type="hierarchical"
            tintColor="#2b3437"
            size={22}
          />
        </Pressable>
        <Text className="flex-1 text-lg font-semibold text-on-surface" numberOfLines={1}>
          {document.title}
        </Text>
        <Pressable onPress={handleEdit} className="p-2">
          <Text className="text-base text-primary font-medium">编辑</Text>
        </Pressable>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="p-4"
      >
        {/* Security Status */}
        <View className="bg-primary-container rounded-xl p-3 mb-4 flex-row items-center">
          <View className="w-8 h-8 bg-primary rounded-full items-center justify-center mr-3">
            <SymbolView
              name="lock"
              type="hierarchical"
              tintColor="#f8f7ff"
              size={16}
            />
          </View>
          <Text className="text-sm text-primary font-medium">已加密存储</Text>
        </View>

        {/* Category */}
        <View className="mb-4 flex-row items-center gap-2">
          <View className="w-6 h-6 bg-surface-container-high rounded items-center justify-center">
            <SymbolView
              name={categoryInfo.icon as any}
              type="hierarchical"
              tintColor="#0056d2"
              size={14}
            />
          </View>
          <Text className="text-sm text-on-surface-variant">{categoryInfo.label}</Text>
        </View>

        {/* Content Card */}
        <View className="bg-surface-container-lowest rounded-xl p-5 mb-4">
          <Text className="text-base text-on-surface leading-6">{document.content}</Text>
        </View>

        {/* Tags */}
        {document.tags.length > 0 && (
          <View className="mb-4">
            <Text className="text-sm font-semibold text-on-surface-variant mb-2">标签</Text>
            <View className="flex-row flex-wrap gap-2">
              {document.tags.map((tag) => (
                <View key={tag} className="bg-primary-fixed/50 rounded-full px-3 py-1.5">
                  <Text className="text-sm text-primary">{tag}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Metadata */}
        <View className="bg-surface-container-low rounded-xl p-4">
          <View className="flex-row items-center gap-2 mb-2">
            <SymbolView name="calendar.badge.plus" type="hierarchical" tintColor="#586064" size={16} />
            <Text className="text-sm text-on-surface-variant">
              创建：{new Date(document.createdAt).toLocaleDateString()}
            </Text>
          </View>
          <View className="flex-row items-center gap-2 mb-2">
            <SymbolView name="arrow.trianglehead.clockwise" type="hierarchical" tintColor="#586064" size={16} />
            <Text className="text-sm text-on-surface-variant">
              更新：{new Date(document.updatedAt).toLocaleDateString()}
            </Text>
          </View>
          {document.lastUsedAt && (
            <View className="flex-row items-center gap-2">
              <SymbolView name="clock.arrow.circlepath" type="hierarchical" tintColor="#586064" size={16} />
              <Text className="text-sm text-on-surface-variant">
                使用：{new Date(document.lastUsedAt).toLocaleDateString()}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Action Bar */}
      <View
        className="flex-row px-4 pt-3 bg-surface-container-lowest border-t border-outline-variant/10 gap-3"
        style={{ paddingBottom: insets.bottom + 12 }}
      >
        <View className="flex-1">
          <Button
            title={copied ? '已复制' : '复制'}
            onPress={handleCopy}
            variant={copied ? 'secondary' : 'primary'}
          />
        </View>
        <View className="flex-1">
          <Button
            title="分享"
            onPress={handleShare}
            variant="secondary"
          />
        </View>
        <View className="flex-1">
          <Button
            title="删除"
            onPress={handleDelete}
            variant="danger"
          />
        </View>
      </View>
    </View>
  );
}