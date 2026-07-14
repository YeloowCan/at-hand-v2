import '../../global.css';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { initDatabase, runMigrations } from '@/db';
import { initDocumentRepository } from '@/features/document/documentRepository';
import { useAuthStore } from '@/store/authStore';
import PinLockScreen from '@/components/PinLockScreen';

export default function RootLayout() {
  const [isDbReady, setIsDbReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auth store state
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const isUnlocked = useAuthStore((state) => state.isUnlocked);
  const pinEnabled = useAuthStore((state) => state.pinEnabled);
  const initializeAuth = useAuthStore((state) => state.initialize);

  useEffect(() => {
    async function bootstrap() {
      try {
        // Initialize database
        await initDatabase();
        // Run migrations
        await runMigrations();
        // Initialize document repository (loads master key)
        await initDocumentRepository();
        setIsDbReady(true);
        // Initialize auth store (loads PIN settings)
        await initializeAuth();
      } catch (err) {
        console.error('[Bootstrap] Failed:', err);
        setError(err instanceof Error ? err.message : 'Initialization failed');
      }
    }
    bootstrap();
  }, [initializeAuth]);

  // Error state
  if (error) {
    return (
      <View className="flex-1 bg-background items-center justify-center px-4">
        <Text className="text-error text-lg font-semibold mb-2">初始化失败</Text>
        <Text className="text-on-surface-variant text-center">{error}</Text>
      </View>
    );
  }

  // Loading state (database not ready)
  if (!isDbReady || !isInitialized) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" color="#00e475" />
        <Text className="text-on-surface-variant mt-4">正在初始化...</Text>
      </View>
    );
  }

  // PIN lock screen (if PIN enabled and not unlocked)
  if (pinEnabled && !isUnlocked) {
    return (
      <View className="flex-1 bg-background">
        <StatusBar style="light" />
        <PinLockScreen onUnlock={() => useAuthStore.getState().unlock()} />
      </View>
    );
  }

  // App is ready and unlocked
  return (
    <View className="flex-1 bg-background">
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#131313' },
        }}
      />
    </View>
  );
}
