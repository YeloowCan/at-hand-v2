/**
 * PIN Lock Screen
 *
 * Full-screen component that requires PIN or biometric authentication
 * before allowing access to the app.
 */

import { useState, useCallback, useEffect } from 'react';
import { View, Text, Pressable, ActivityIndicator, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { useAuthStore } from '@/store/authStore';
import { getPlatformIcon } from '@/utils/icons';

interface PinLockScreenProps {
  onUnlock: () => void;
}

export default function PinLockScreen({ onUnlock }: PinLockScreenProps) {
  const insets = useSafeAreaInsets();

  const verifyPin = useAuthStore((state) => state.verifyPin);
  const authenticateWithBiometric = useAuthStore((state) => state.authenticateWithBiometric);
  const isBiometricAvailable = useAuthStore((state) => state.isBiometricAvailable);
  const biometricEnabled = useAuthStore((state) => state.biometricEnabled);

  const [pinInput, setPinInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [biometricType, setBiometricType] = useState<string>('none');
  const [showBiometricButton, setShowBiometricButton] = useState(false);

  // Check biometric availability on mount
  useEffect(() => {
    async function checkBiometric() {
      const { available, type } = await isBiometricAvailable();
      setBiometricType(type);
      setShowBiometricButton(available && biometricEnabled);

      // If biometric is enabled, try to authenticate automatically
      if (available && biometricEnabled) {
        const success = await authenticateWithBiometric();
        if (success) {
          onUnlock();
        }
      }
    }
    checkBiometric();
  }, [isBiometricAvailable, biometricEnabled, authenticateWithBiometric, onUnlock]);

  const handleDigit = useCallback((digit: string) => {
    if (pinInput.length < 6) {
      setPinInput((prev) => prev + digit);
      setError(null);
    }
  }, [pinInput.length]);

  const handleDelete = useCallback(() => {
    setPinInput((prev) => prev.slice(0, -1));
    setError(null);
  }, []);

  const handleVerify = useCallback(async () => {
    if (pinInput.length < 4) {
      setError('PIN码至少4位');
      return;
    }

    setIsVerifying(true);
    setError(null);

    try {
      const isValid = await verifyPin(pinInput);
      if (isValid) {
        onUnlock();
      } else {
        setError('PIN码错误');
        setPinInput('');
      }
    } catch {
      setError('验证失败，请重试');
      setPinInput('');
    } finally {
      setIsVerifying(false);
    }
  }, [pinInput, verifyPin, onUnlock]);

  const handleBiometric = useCallback(async () => {
    setIsVerifying(true);
    try {
      const success = await authenticateWithBiometric();
      if (success) {
        onUnlock();
      }
    } catch {
      Alert.alert('生物识别失败', '请使用PIN码解锁');
    } finally {
      setIsVerifying(false);
    }
  }, [authenticateWithBiometric, onUnlock]);

  // Auto-submit when 6 digits entered
  useEffect(() => {
    if (pinInput.length === 6) {
      handleVerify();
    }
  }, [pinInput.length, handleVerify]);

  const getBiometricIcon = () => {
    if (biometricType === 'face') {
      return getPlatformIcon('faceId');
    }
    return getPlatformIcon('fingerprint');
  };

  return (
    <View
      className="flex-1 bg-background items-center justify-center"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
    >
      {/* App Logo/Title */}
      <View className="mb-8">
        <SymbolView
          name={getPlatformIcon('lockShield')}
          type="hierarchical"
          tintColor="#00e475"
          size={64}
        />
      </View>

      <Text className="text-2xl font-semibold text-on-surface mb-2">即取 AtHand</Text>
      <Text className="text-base text-on-surface-variant mb-8">输入PIN码解锁</Text>

      {/* PIN Display */}
      <View className="flex-row justify-center mb-6">
        {[...Array(6)].map((_, i) => (
          <View
            key={i}
            className={`w-4 h-4 rounded-full mx-2 border-2 ${
              i < pinInput.length ? 'bg-primary border-primary' : 'border-outline-variant'
            }`}
          />
        ))}
      </View>

      {/* Error Message */}
      {error && (
        <View className="mb-4 px-4">
          <Text className="text-error text-center">{error}</Text>
        </View>
      )}

      {/* Number Pad */}
      <View className="flex-row flex-wrap justify-center w-[85%] max-w-[300px]">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
          <Pressable
            key={num}
            className="w-[33.33%] aspect-[1.2] justify-center items-center active:bg-surface-container-high"
            onPress={() => handleDigit(String(num))}
            disabled={isVerifying}
          >
            <Text className="text-3xl text-on-surface font-medium">{num}</Text>
          </Pressable>
        ))}

        {/* Biometric button (if available) */}
        {showBiometricButton ? (
          <Pressable
            className="w-[33.33%] aspect-[1.2] justify-center items-center active:bg-surface-container-high"
            onPress={handleBiometric}
            disabled={isVerifying}
          >
            <SymbolView
              name={getBiometricIcon() as any}
              type="hierarchical"
              tintColor="#00e475"
              size={32}
            />
          </Pressable>
        ) : (
          <View className="w-[33.33%] aspect-[1.2]" />
        )}

        <Pressable
          className="w-[33.33%] aspect-[1.2] justify-center items-center active:bg-surface-container-high"
          onPress={() => handleDigit('0')}
          disabled={isVerifying}
        >
          <Text className="text-3xl text-on-surface font-medium">0</Text>
        </Pressable>

        <Pressable
          className="w-[33.33%] aspect-[1.2] justify-center items-center active:bg-surface-container-high"
          onPress={handleDelete}
          disabled={isVerifying}
        >
          <SymbolView
            name={getPlatformIcon('close')}
            type="hierarchical"
            tintColor="#c6c6ca"
            size={28}
          />
        </Pressable>
      </View>

      {/* Loading indicator */}
      {isVerifying && (
        <View className="absolute inset-0 bg-background/50 items-center justify-center">
          <ActivityIndicator size="large" color="#00e475" />
        </View>
      )}
    </View>
  );
}
