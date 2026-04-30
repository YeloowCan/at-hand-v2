import { Pressable, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import type { DocumentCategory } from '@/features/document/types';

const CATEGORY_ICONS: Record<DocumentCategory, string> = {
  ID_CARD: 'person.badge.key.fill',
  BANK_CARD: 'creditcard.fill',
  SOCIAL_SECURITY: 'cross.case.fill',
  DRIVER_LICENSE: 'car.fill',
  CONTRACT: 'doc.text.fill',
  ADDRESS: 'house.fill',
  OTHER: 'key.fill',
};

interface CategoryChipProps {
  category: DocumentCategory;
  label: string;
  icon?: string;
  selected: boolean;
  onPress?: () => void;
}

export default function CategoryChip({
  category,
  label,
  icon,
  selected,
  onPress,
}: CategoryChipProps) {
  const symbolIcon = icon || CATEGORY_ICONS[category];

  return (
    <Pressable
      onPress={onPress}
      className={`flex-row items-center rounded-full px-3.5 py-2.5 mr-2.5 ${
        selected
          ? 'bg-primary'
          : 'bg-surface-container-lowest border border-outline-variant/15'
      }`}
      style={{
        shadowColor: selected ? '#0056d2' : 'transparent',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: selected ? 0.2 : 0,
        shadowRadius: 4,
        elevation: selected ? 2 : 0,
      }}
    >
      <View
        className={`w-5 h-5 rounded-full items-center justify-center mr-2 ${
          selected ? 'bg-on-primary/20' : 'bg-surface-container-high'
        }`}
      >
        <SymbolView
          name={symbolIcon as any}
          type="hierarchical"
          tintColor={selected ? '#f8f7ff' : '#0056d2'}
          size={14}
        />
      </View>
      <Text
        className={`text-sm font-medium ${
          selected ? 'text-on-primary' : 'text-on-surface'
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
}