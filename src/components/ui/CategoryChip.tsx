import { Pressable, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { getPlatformIcon, categoryIcons, type IconName } from '@/utils/icons';

interface CategoryChipProps {
  category: string; // 分类ID
  label: string;
  icon?: IconName; // 可选图标（用于自定义分类）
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
  // 优先使用传入的图标，否则查找映射表，最后默认为 key
  const iconKey: IconName = icon || categoryIcons[category] || 'key';
  const symbolIcon = getPlatformIcon(iconKey);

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
          name={symbolIcon}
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