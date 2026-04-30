import { Pressable, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import type { Document, DocumentCategory } from '@/features/document/types';

const CATEGORY_MAP: Record<DocumentCategory, { label: string; icon: string }> = {
  ID_CARD: { label: '身份证', icon: 'person.badge.key.fill' },
  BANK_CARD: { label: '银行卡', icon: 'creditcard.fill' },
  SOCIAL_SECURITY: { label: '社保卡', icon: 'cross.case.fill' },
  DRIVER_LICENSE: { label: '驾驶证', icon: 'car.fill' },
  CONTRACT: { label: '合同', icon: 'doc.text.fill' },
  ADDRESS: { label: '地址', icon: 'house.fill' },
  OTHER: { label: '其他', icon: 'key.fill' },
};

interface DocumentCardProps {
  document: Document;
  onPress: () => void;
  onLongPress?: () => void;
}

export default function DocumentCard({
  document,
  onPress,
  onLongPress,
}: DocumentCardProps) {
  const categoryInfo = CATEGORY_MAP[document.category];

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return '今天';
    if (diffDays === 1) return '昨天';
    if (diffDays < 7) return `${diffDays}天前`;
    return date.toLocaleDateString();
  };

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      className="bg-surface-container-lowest rounded-xl p-4"
      style={{
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
      }}
    >
      {({ pressed }) => (
        <View className={`${pressed ? 'opacity-90' : ''}`}>
          <View className="flex-row justify-between items-center mb-2">
            <View className="flex-row items-center gap-1.5">
              <View className="w-6 h-6 bg-surface-container-high rounded items-center justify-center">
                <SymbolView
                  name={categoryInfo.icon as any}
                  type="hierarchical"
                  tintColor="#0056d2"
                  size={14}
                />
              </View>
              <Text className="text-xs text-on-surface-variant">
                {categoryInfo.label}
              </Text>
            </View>
            <Text className="text-xs text-on-surface-variant/60">
              {formatDate(document.lastUsedAt || document.updatedAt)}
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
                  className="bg-primary-fixed/50 rounded-full px-2 py-0.5"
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