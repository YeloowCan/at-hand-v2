import '../../global.css';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { initDatabase, runMigrations } from '@/db';
import { initDocumentRepository } from '@/features/document/documentRepository';

export default function RootLayout() {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function bootstrap() {
      try {
        // Initialize database
        await initDatabase();
        // Run migrations
        await runMigrations();
        // Initialize document repository (loads master key)
        await initDocumentRepository();
        setIsReady(true);
      } catch (err) {
        console.error('[Bootstrap] Failed:', err);
        setError(err instanceof Error ? err.message : 'Initialization failed');
      }
    }
    bootstrap();
  }, []);

  if (error) {
    return (
      <View className="flex-1 bg-background items-center justify-center px-4">
        <Text className="text-error text-lg font-semibold mb-2">初始化失败</Text>
        <Text className="text-on-surface-variant text-center">{error}</Text>
      </View>
    );
  }

  if (!isReady) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator size="large" color="#0056d2" />
        <Text className="text-on-surface-variant mt-4">正在初始化...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#f8f9fa' },
        }}
      />
    </View>
  );
}