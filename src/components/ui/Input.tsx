import { View, Text, TextInput as RNTextInput, type TextInputProps as RNTextInputProps, type ViewStyle } from 'react-native';

interface InputProps extends RNTextInputProps {
  label?: string;
  error?: string;
  containerStyle?: ViewStyle;
}

export default function Input({ label, error, containerStyle, style, ...props }: InputProps) {
  return (
    <View className="mb-4" style={containerStyle}>
      {label && (
        <Text className="text-sm font-semibold text-on-surface-variant mb-1.5">
          {label}
        </Text>
      )}
      <RNTextInput
        className={`bg-surface-container-high text-on-surface text-base px-4 py-3 rounded ${
          error ? 'border-b-2 border-error' : ''
        } ${props.multiline ? 'min-h-[100px] text-top' : ''}`}
        placeholderTextColor="#586064"
        style={style}
        {...props}
      />
      {error && <Text className="text-sm text-error mt-1">{error}</Text>}
    </View>
  );
}