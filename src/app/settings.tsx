import { useState, useCallback, useEffect } from 'react';
import { View, Text, ScrollView, Pressable, Switch, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { useAuthStore } from '@/store/authStore';
import Button from '@/components/ui/Button';
import { getPlatformIcon } from '@/utils/icons';

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Auth store for security settings
  const pinEnabled = useAuthStore((state) => state.pinEnabled);
  const biometricEnabled = useAuthStore((state) => state.biometricEnabled);
  const clipboardAutoClear = useAuthStore((state) => state.clipboardAutoClear);
  const setPin = useAuthStore((state) => state.setPin);
  const removePin = useAuthStore((state) => state.removePin);
  const toggleBiometric = useAuthStore((state) => state.toggleBiometric);
  const toggleClipboardAutoClear = useAuthStore((state) => state.toggleClipboardAutoClear);
  const isBiometricAvailable = useAuthStore((state) => state.isBiometricAvailable);

  const [isPinSetting, setIsPinSetting] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [pinStep, setPinStep] = useState<'input' | 'confirm'>('input');
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState<string>('none');
  const [isLoading, setIsLoading] = useState(false);

  // Check biometric availability on mount
  useEffect(() => {
    async function checkBiometric() {
      const { available, type } = await isBiometricAvailable();
      setBiometricAvailable(available);
      setBiometricType(type);
    }
    checkBiometric();
  }, [isBiometricAvailable]);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const handlePinToggle = useCallback(
    async (value: boolean) => {
      if (value) {
        // Enable PIN: show setup modal
        setIsPinSetting(true);
        setPinInput('');
        setPinConfirm('');
        setPinStep('input');
      } else {
        // Disable PIN: remove from SecureStore
        setIsLoading(true);
        try {
          await removePin();
          Alert.alert('成功', 'PIN码已关闭');
        } catch (err) {
          Alert.alert('错误', err instanceof Error ? err.message : '关闭PIN码失败');
        } finally {
          setIsLoading(false);
        }
      }
    },
    [removePin]
  );

  const handlePinDigit = useCallback((digit: string) => {
    if (pinStep === 'input') {
      if (pinInput.length < 6) {
        setPinInput((prev) => prev + digit);
      }
    } else {
      if (pinConfirm.length < 6) {
        setPinConfirm((prev) => prev + digit);
      }
    }
  }, [pinStep, pinInput.length, pinConfirm.length]);

  const handlePinDelete = useCallback(() => {
    if (pinStep === 'input') {
      setPinInput((prev) => prev.slice(0, -1));
    } else {
      setPinConfirm((prev) => prev.slice(0, -1));
    }
  }, [pinStep]);

  const handlePinSubmit = useCallback(async () => {
    if (pinStep === 'input') {
      if (pinInput.length < 4) {
        Alert.alert('错误', 'PIN码至少4位');
        return;
      }
      setPinStep('confirm');
    } else {
      if (pinInput !== pinConfirm) {
        Alert.alert('错误', '两次输入的PIN码不一致');
        setPinConfirm('');
        return;
      }

      setIsLoading(true);
      try {
        await setPin(pinInput);
        setIsPinSetting(false);
        Alert.alert('成功', 'PIN码已设置');
      } catch (err) {
        Alert.alert('错误', err instanceof Error ? err.message : '设置PIN码失败');
      } finally {
        setIsLoading(false);
      }
    }
  }, [pinStep, pinInput, pinConfirm, setPin]);

  const handlePinCancel = useCallback(() => {
    setIsPinSetting(false);
    setPinInput('');
    setPinConfirm('');
  }, []);

  const handleBiometricToggle = useCallback(
    async (value: boolean) => {
      setIsLoading(true);
      try {
        await toggleBiometric(value);
        if (value) {
          Alert.alert('成功', '生物识别已开启');
        }
      } catch (err) {
        Alert.alert('错误', err instanceof Error ? err.message : '设置生物识别失败');
      } finally {
        setIsLoading(false);
      }
    },
    [toggleBiometric]
  );

  const handleClipboardToggle = useCallback(
    async (value: boolean) => {
      try {
        await toggleClipboardAutoClear(value);
      } catch (err) {
        Alert.alert('错误', err instanceof Error ? err.message : '设置失败');
      }
    },
    [toggleClipboardAutoClear]
  );

  const renderPinSetup = () => (
    <View
      className="absolute inset-0 bg-background/80 justify-center items-center"
      style={{ top: insets.top }}
    >
      <View
        className="bg-surface-container-lowest rounded-2xl p-6 w-[85%] max-w-[340px]"
        style={{
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.15,
          shadowRadius: 24,
          elevation: 8,
        }}
      >
        <Text className="text-xl font-semibold text-on-surface text-center mb-2">
          {pinStep === 'input' ? '设置PIN码' : '确认PIN码'}
        </Text>
        <Text className="text-sm text-on-surface-variant text-center mb-6">
          {pinStep === 'input' ? '输入4-6位数字' : '再次输入PIN码'}
        </Text>

        {/* PIN Display */}
        <View className="flex-row justify-center mb-8">
          {[...Array(6)].map((_, i) => {
            const currentPin = pinStep === 'input' ? pinInput : pinConfirm;
            const showDot = i < currentPin.length;
            return (
              <View
                key={i}
                className={`w-3.5 h-3.5 rounded-full mx-2 border-2 ${
                  showDot ? 'bg-primary border-primary' : 'border-outline-variant'
                }`}
              />
            );
          })}
        </View>

        {/* Number Pad */}
        <View className="flex-row flex-wrap justify-center mb-6">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <Pressable
              key={num}
              className="w-[30%] aspect-[1.5] justify-center items-center"
              onPress={() => handlePinDigit(String(num))}
              disabled={isLoading}
            >
              <Text className="text-2xl text-on-surface font-medium">{num}</Text>
            </Pressable>
          ))}
          <Pressable
            className="w-[30%] aspect-[1.5] justify-center items-center"
            onPress={handlePinCancel}
            disabled={isLoading}
          >
            <Text className="text-base text-on-surface-variant">取消</Text>
          </Pressable>
          <Pressable
            className="w-[30%] aspect-[1.5] justify-center items-center"
            onPress={() => handlePinDigit('0')}
            disabled={isLoading}
          >
            <Text className="text-2xl text-on-surface font-medium">0</Text>
          </Pressable>
          <Pressable
            className="w-[30%] aspect-[1.5] justify-center items-center"
            onPress={handlePinDelete}
            disabled={isLoading}
          >
            <SymbolView
              name={getPlatformIcon('close')}
              type="hierarchical"
              tintColor="#2b3437"
              size={24}
            />
          </Pressable>
        </View>

        <Button
          title={pinStep === 'input' ? '下一步' : '确认'}
          onPress={handlePinSubmit}
          disabled={pinStep === 'input' ? pinInput.length < 4 : pinConfirm.length < 4}
          loading={isLoading}
        />
      </View>
    </View>
  );

  const getBiometricLabel = () => {
    if (biometricType === 'face') {
      return 'Face ID';
    }
    if (biometricType === 'fingerprint') {
      return '指纹';
    }
    return '生物识别';
  };

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 bg-surface-container-lowest border-b border-outline-variant/10">
        <Pressable onPress={handleBack} className="p-2 mr-2">
          <SymbolView
            name={getPlatformIcon('arrowLeft')}
            type="hierarchical"
            tintColor="#2b3437"
            size={22}
          />
        </Pressable>
        <Text className="text-lg font-semibold text-on-surface">设置</Text>
      </View>

      <ScrollView className="flex-1">
        {/* Security Section */}
        <View className="mt-6">
          <Text className="text-sm font-semibold text-primary px-4 mb-2">安全</Text>

          <View className="bg-surface-container-lowest">
            {/* PIN Code */}
            <View className="flex-row items-center justify-between px-4 py-3.5 border-b border-outline-variant/10">
              <View className="flex-row items-center shrink">
                <View className="w-8 h-8 bg-surface-container-high rounded items-center justify-center mr-3">
                  <SymbolView
                    name={getPlatformIcon('lock')}
                    type="hierarchical"
                    tintColor="#0056d2"
                    size={18}
                  />
                </View>
                <View className="shrink">
                  <Text className="text-base text-on-surface">PIN码</Text>
                  <Text className="text-xs text-on-surface-variant mt-0.5">启动时需要输入PIN码</Text>
                </View>
              </View>
              <Switch
                value={pinEnabled}
                onValueChange={handlePinToggle}
                trackColor={{ false: '#e3e9ec', true: '#0056d2' }}
                disabled={isLoading}
              />
            </View>

            {/* Biometric */}
            <View className="flex-row items-center justify-between px-4 py-3.5 border-b border-outline-variant/10">
              <View className="flex-row items-center shrink">
                <View className="w-8 h-8 bg-surface-container-high rounded items-center justify-center mr-3">
                  <SymbolView
                    name={getPlatformIcon('fingerprint')}
                    type="hierarchical"
                    tintColor="#0056d2"
                    size={18}
                  />
                </View>
                <View className="shrink">
                  <Text className="text-base text-on-surface">生物识别</Text>
                  <Text className="text-xs text-on-surface-variant mt-0.5">
                    {biometricAvailable ? `使用${getBiometricLabel()}解锁` : '此设备不支持生物识别'}
                  </Text>
                </View>
              </View>
              <Switch
                value={biometricEnabled}
                onValueChange={handleBiometricToggle}
                trackColor={{ false: '#e3e9ec', true: '#0056d2' }}
                disabled={!biometricAvailable || !pinEnabled || isLoading}
              />
            </View>

            {/* Clipboard Auto Clear */}
            <View className="flex-row items-center justify-between px-4 py-3.5">
              <View className="flex-row items-center shrink">
                <View className="w-8 h-8 bg-surface-container-high rounded items-center justify-center mr-3">
                  <SymbolView
                    name={getPlatformIcon('clipboard')}
                    type="hierarchical"
                    tintColor="#0056d2"
                    size={18}
                  />
                </View>
                <View className="shrink">
                  <Text className="text-base text-on-surface">剪贴板自动清除</Text>
                  <Text className="text-xs text-on-surface-variant mt-0.5">复制后30秒自动清除</Text>
                </View>
              </View>
              <Switch
                value={clipboardAutoClear}
                onValueChange={handleClipboardToggle}
                trackColor={{ false: '#e3e9ec', true: '#0056d2' }}
              />
            </View>
          </View>
        </View>

        {/* Data Section */}
        <View className="mt-6">
          <Text className="text-sm font-semibold text-primary px-4 mb-2">数据</Text>

          <View className="bg-surface-container-lowest">
            <Pressable className="flex-row items-center justify-between px-4 py-3.5 border-b border-outline-variant/10">
              <View className="flex-row items-center">
                <View className="w-8 h-8 bg-surface-container-high rounded items-center justify-center mr-3">
                  <SymbolView
                    name={getPlatformIcon('share')}
                    type="hierarchical"
                    tintColor="#0056d2"
                    size={18}
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-base text-on-surface">导出数据</Text>
                  <Text className="text-xs text-on-surface-variant mt-0.5">将所有文档导出为加密文件</Text>
                </View>
              </View>
              <SymbolView
                name={getPlatformIcon('chevronRight')}
                type="hierarchical"
                tintColor="#abb3b7"
                size={18}
              />
            </Pressable>

            <Pressable className="flex-row items-center justify-between px-4 py-3.5">
              <View className="flex-row items-center">
                <View className="w-8 h-8 bg-surface-container-high rounded items-center justify-center mr-3">
                  <SymbolView
                    name={getPlatformIcon('trash')}
                    type="hierarchical"
                    tintColor="#9f403d"
                    size={18}
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-base text-on-surface">清空所有数据</Text>
                  <Text className="text-xs text-on-surface-variant mt-0.5">删除所有文档，此操作不可撤销</Text>
                </View>
              </View>
              <SymbolView
                name={getPlatformIcon('chevronRight')}
                type="hierarchical"
                tintColor="#abb3b7"
                size={18}
              />
            </Pressable>
          </View>
        </View>

        {/* About Section */}
        <View className="mt-6 mb-8">
          <Text className="text-sm font-semibold text-primary px-4 mb-2">关于</Text>

          <View className="bg-surface-container-lowest">
            <View className="flex-row items-center justify-between px-4 py-3.5 border-b border-outline-variant/10">
              <View className="flex-row items-center">
                <View className="w-8 h-8 bg-surface-container-high rounded items-center justify-center mr-3">
                  <SymbolView
                    name={getPlatformIcon('info')}
                    type="hierarchical"
                    tintColor="#0056d2"
                    size={18}
                  />
                </View>
                <Text className="text-base text-on-surface">版本</Text>
              </View>
              <Text className="text-base text-on-surface-variant">1.0.0</Text>
            </View>

            <Pressable className="flex-row items-center justify-between px-4 py-3.5 border-b border-outline-variant/10">
              <View className="flex-row items-center">
                <View className="w-8 h-8 bg-surface-container-high rounded items-center justify-center mr-3">
                  <SymbolView
                    name={getPlatformIcon('shield')}
                    type="hierarchical"
                    tintColor="#0056d2"
                    size={18}
                  />
                </View>
                <Text className="text-base text-on-surface">隐私政策</Text>
              </View>
              <SymbolView
                name={getPlatformIcon('chevronRight')}
                type="hierarchical"
                tintColor="#abb3b7"
                size={18}
              />
            </Pressable>

            <Pressable className="flex-row items-center justify-between px-4 py-3.5">
              <View className="flex-row items-center">
                <View className="w-8 h-8 bg-surface-container-high rounded items-center justify-center mr-3">
                  <SymbolView
                    name={getPlatformIcon('document')}
                    type="hierarchical"
                    tintColor="#0056d2"
                    size={18}
                  />
                </View>
                <Text className="text-base text-on-surface">使用条款</Text>
              </View>
              <SymbolView
                name={getPlatformIcon('chevronRight')}
                type="hierarchical"
                tintColor="#abb3b7"
                size={18}
              />
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {isPinSetting && renderPinSetup()}

      {/* Loading overlay */}
      {isLoading && !isPinSetting && (
        <View className="absolute inset-0 bg-background/50 items-center justify-center">
          <ActivityIndicator size="large" color="#0056d2" />
        </View>
      )}
    </View>
  );
}