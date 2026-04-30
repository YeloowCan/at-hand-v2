import { Pressable, Text, ActivityIndicator, View, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}

export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  style,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const sizeClasses = {
    sm: 'px-4 py-2',
    md: 'px-5 py-3',
    lg: 'px-6 py-4',
  };

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  const isPrimary = variant === 'primary';

  const textContent = (
    <Text
      className={`font-semibold ${textSizeClasses[size]} ${
        isPrimary
          ? 'text-on-primary'
          : variant === 'secondary'
            ? 'text-on-surface'
            : variant === 'danger'
              ? 'text-on-error'
              : 'text-primary'
      } ${isDisabled ? 'opacity-50' : ''}`}
    >
      {title}
    </Text>
  );

  const content = loading ? (
    <ActivityIndicator size="small" color={isPrimary ? '#f8f7ff' : '#0056d2'} />
  ) : (
    textContent
  );

  // Primary button uses gradient
  if (isPrimary) {
    return (
      <Pressable onPress={onPress} disabled={isDisabled} style={style}>
        {({ pressed }) => (
          <LinearGradient
            colors={['#0056d2', '#004bb9']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className={`${sizeClasses[size]} rounded-lg items-center justify-center ${
              pressed && !isDisabled ? 'opacity-90' : ''
            } ${isDisabled ? 'opacity-50' : ''}`}
          >
            {content}
          </LinearGradient>
        )}
      </Pressable>
    );
  }

  const bgClasses = {
    secondary: 'bg-surface-container-highest',
    danger: 'bg-error',
    ghost: 'bg-transparent',
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={style}
      className={`${sizeClasses[size]} ${bgClasses[variant]} rounded-lg items-center justify-center ${
        variant === 'secondary' ? 'border border-outline-variant/10' : ''
      } ${isDisabled ? 'opacity-50' : ''}`}
    >
      {({ pressed }) => (
        <View className={`${pressed && !isDisabled ? 'opacity-80' : ''}`}>
          {content}
        </View>
      )}
    </Pressable>
  );
}