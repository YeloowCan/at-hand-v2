import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import type { Document } from '@/features/document/types';
import { useCategoryStore } from '@/store/categoryStore';
import { getPlatformIcon } from '@/utils/icons';

interface DocumentCardProps {
  document: Document;
  onPress: () => void;
  onLongPress?: () => void;
}

function formatRelativeDate(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return '今天';
  if (diffDays === 1) return '昨天';
  if (diffDays < 7) return `${diffDays}天前`;
  return date.toLocaleDateString();
}

function DocumentCard({ document, onPress, onLongPress }: DocumentCardProps) {
  const getCategoryById = useCategoryStore((state) => state.getCategoryById);
  const category = getCategoryById(document.category);
  const categoryLabel = category?.label || '其他';
  const iconKey = category?.iconKey || 'key';
  const iconName = getPlatformIcon(iconKey);

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      className="bg-surface-container-low rounded p-4"
    >
      {({ pressed }) => (
        <View className={`${pressed ? 'opacity-90' : ''}`}>
          <View className="flex-row justify-between items-center mb-2">
            <View className="flex-row items-center gap-1.5">
              <View className="w-6 h-6 bg-surface-container-high rounded items-center justify-center">
                <SymbolView
                  name={iconName}
                  type="hierarchical"
                  tintColor="#00e475"
                  size={14}
                />
              </View>
              <Text className="text-xs text-on-surface-variant">
                {categoryLabel}
              </Text>
            </View>
            <Text className="text-xs text-on-surface-variant/60">
              {formatRelativeDate(document.lastUsedAt || document.updatedAt)}
            </Text>
          </View>

          <Text className="text-base font-semibold text-on-surface mb-1.5" numberOfLines={1}>
            {document.title}
          </Text>

          <Text className="text-sm text-on-surface-variant leading-5" numberOfLines={2}>
            {document.content}
          </Text>

          {document.tags.length > 0 && (
            <View className="flex-row flex-wrap mt-2.5 gap-1.5 items-center">
              {document.tags.slice(0, 3).map((tag) => (
                <View
                  key={tag}
                  className="bg-primary-container rounded-full px-2 py-0.5"
                >
                  <Text className="text-xs text-primary">{tag}</Text>
                </View>
              ))}
              {document.tags.length > 3 && (
                <Text className="text-xs text-on-surface-variant/60 ml-1">
                  +{document.tags.length - 3}
                </Text>
              )}
            </View>
          )}
        </View>
      )}
    </Pressable>
  );
}

export default memo(DocumentCard);
