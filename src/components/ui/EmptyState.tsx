import { View, Text } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { getPlatformIcon, type IconName } from '@/utils/icons';

interface EmptyStateProps {
  icon?: IconName;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

const DEFAULT_ICON: IconName = 'folder';

export default function EmptyState({
  icon = DEFAULT_ICON,
  title,
  description,
  action,
}: EmptyStateProps) {
  const iconName = getPlatformIcon(icon);

  return (
    <View className="items-center justify-center py-12 px-8 bg-surface-container-low rounded-xl">
      <View className="w-16 h-16 bg-surface-container-high rounded-full items-center justify-center mb-4">
        <SymbolView
          name={iconName}
          type="hierarchical"
          tintColor="#586064"
          size={32}
        />
      </View>
      <Text className="text-lg font-semibold text-on-surface mb-2 text-center">
        {title}
      </Text>
      {description && (
        <Text className="text-sm text-on-surface-variant text-center leading-5">
          {description}
        </Text>
      )}
      {action && <View className="mt-5">{action}</View>}
    </View>
  );
}