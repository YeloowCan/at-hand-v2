import { useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Switch, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSettingsStore } from '@/store/settingsStore';
import Button from '@/components/ui/Button';

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const settings = useSettingsStore((state) => state.settings);
  const updateSettings = useSettingsStore((state) => state.updateSettings);

  const [isPinSetting, setIsPinSetting] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [pinStep, setPinStep] = useState<'input' | 'confirm'>('input');

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const handlePinToggle = useCallback((value: boolean) => {
    if (value) {
      setIsPinSetting(true);
      setPinInput('');
      setPinConfirm('');
      setPinStep('input');
    } else {
      updateSettings({ pinEnabled: false, pin: undefined });
    }
  }, [updateSettings]);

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

  const handlePinSubmit = useCallback(() => {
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
      updateSettings({ pinEnabled: true, pin: pinInput });
      setIsPinSetting(false);
      Alert.alert('成功', 'PIN码已设置');
    }
  }, [pinStep, pinInput, pinConfirm, updateSettings]);

  const handlePinCancel = useCallback(() => {
    setIsPinSetting(false);
    setPinInput('');
    setPinConfirm('');
  }, []);

  const renderPinSetup = () => (
    <View style={styles.pinOverlay}>
      <View style={styles.pinModal}>
        <Text style={styles.pinTitle}>
          {pinStep === 'input' ? '设置PIN码' : '确认PIN码'}
        </Text>
        <Text style={styles.pinSubtitle}>
          {pinStep === 'input' ? '输入4-6位数字' : '再次输入PIN码'}
        </Text>

        {/* PIN Display */}
        <View style={styles.pinDisplay}>
          {[...Array(6)].map((_, i) => {
            const currentPin = pinStep === 'input' ? pinInput : pinConfirm;
            const showDot = i < currentPin.length;
            return (
              <View
                key={i}
                style={[
                  styles.pinDot,
                  showPinDots && styles.pinDotFilled,
                ]}
              />
            );
          })}
        </View>

        {/* Number Pad */}
        <View style={styles.numberPad}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <Pressable
              key={num}
              style={styles.numberKey}
              onPress={() => handlePinDigit(String(num))}
            >
              <Text style={styles.numberKeyText}>{num}</Text>
            </Pressable>
          ))}
          <Pressable style={styles.numberKey} onPress={handlePinCancel}>
            <Text style={styles.numberKeyText}>取消</Text>
          </Pressable>
          <Pressable
            style={styles.numberKey}
            onPress={() => handlePinDigit('0')}
          >
            <Text style={styles.numberKeyText}>0</Text>
          </Pressable>
          <Pressable style={styles.numberKey} onPress={handlePinDelete}>
            <Text style={styles.numberKeyText}>⌫</Text>
          </Pressable>
        </View>

        <Button
          title={pinStep === 'input' ? '下一步' : '确认'}
          onPress={handlePinSubmit}
          disabled={pinStep === 'input' ? pinInput.length < 4 : pinConfirm.length < 4}
        />
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={handleBack} style={styles.backButton}>
          <Text style={styles.backText}>←</Text>
        </Pressable>
        <Text style={styles.title}>设置</Text>
      </View>

      <ScrollView style={styles.content}>
        {/* Security Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>安全</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>PIN码</Text>
              <Text style={styles.settingDesc}>启动时需要输入PIN码</Text>
            </View>
            <Switch
              value={settings.pinEnabled}
              onValueChange={handlePinToggle}
              trackColor={{ false: '#E5E7EB', true: '#3B82F6' }}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>生物识别</Text>
              <Text style={styles.settingDesc}>使用Face ID或指纹解锁</Text>
            </View>
            <Switch
              value={settings.biometricEnabled}
              onValueChange={(value) => updateSettings({ biometricEnabled: value })}
              trackColor={{ false: '#E5E7EB', true: '#3B82F6' }}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>剪贴板自动清除</Text>
              <Text style={styles.settingDesc}>复制后30秒自动清除</Text>
            </View>
            <Switch
              value={settings.clipboardAutoClear}
              onValueChange={(value) => updateSettings({ clipboardAutoClear: value })}
              trackColor={{ false: '#E5E7EB', true: '#3B82F6' }}
            />
          </View>
        </View>

        {/* Data Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>数据</Text>

          <Pressable style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>导出数据</Text>
              <Text style={styles.settingDesc}>将所有文档导出为加密文件</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>

          <Pressable style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>清空所有数据</Text>
              <Text style={styles.settingDesc}>删除所有文档，此操作不可撤销</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>关于</Text>

          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>版本</Text>
            <Text style={styles.settingValue}>1.0.0</Text>
          </View>

          <Pressable style={styles.settingRow}>
            <Text style={styles.settingLabel}>隐私政策</Text>
            <Text style={styles.chevron}>›</Text>
          </Pressable>

          <Pressable style={styles.settingRow}>
            <Text style={styles.settingLabel}>使用条款</Text>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        </View>
      </ScrollView>

      {isPinSetting && renderPinSetup()}
    </View>
  );
}

// Helper variable for PIN dot styling
const showPinDots = true;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  backText: {
    fontSize: 24,
    color: '#374151',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  content: {
    flex: 1,
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  settingInfo: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    color: '#1F2937',
  },
  settingDesc: {
    fontSize: 13,
    color: '#9CA3AF',
    marginTop: 2,
  },
  settingValue: {
    fontSize: 16,
    color: '#6B7280',
  },
  chevron: {
    fontSize: 20,
    color: '#9CA3AF',
  },
  pinOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pinModal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    width: '85%',
    maxWidth: 340,
  },
  pinTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  pinSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  pinDisplay: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 32,
  },
  pinDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    marginHorizontal: 8,
  },
  pinDotFilled: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  numberPad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 24,
  },
  numberKey: {
    width: '30%',
    aspectRatio: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  numberKeyText: {
    fontSize: 24,
    color: '#374151',
  },
});
