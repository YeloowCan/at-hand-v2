import { Pressable, Text, View, StyleSheet } from 'react-native';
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
      style={({ pressed }) => [
        styles.card,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.header}>
        <View style={styles.category}>
          <Text style={styles.categoryIcon}>{categoryInfo.icon}</Text>
          <Text style={styles.categoryLabel}>{categoryInfo.label}</Text>
        </View>
        <Text style={styles.date}>{formatDate(document.lastUsedAt || document.updatedAt)}</Text>
      </View>

      <Text style={styles.title} numberOfLines={1}>
        {document.title}
      </Text>

      <Text style={styles.content} numberOfLines={2}>
        {document.content}
      </Text>

      {document.tags.length > 0 && (
        <View style={styles.tags}>
          {document.tags.slice(0, 3).map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
          {document.tags.length > 3 && (
            <Text style={styles.moreTags}>+{document.tags.length - 3}</Text>
          )}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  category: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  categoryLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  date: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 6,
  },
  content: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
    gap: 6,
    alignItems: 'center',
  },
  tag: {
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tagText: {
    fontSize: 11,
    color: '#3B82F6',
  },
  moreTags: {
    fontSize: 11,
    color: '#9CA3AF',
    marginLeft: 4,
  },
});
