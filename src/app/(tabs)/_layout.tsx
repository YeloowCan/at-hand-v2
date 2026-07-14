import { Tabs } from 'expo-router';
import { View, Pressable, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { getPlatformIcon } from '@/utils/icons';

export default function TabsLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: 'rgba(53, 53, 52, 0.6)',
          borderTopColor: 'transparent',
          borderTopWidth: 0,
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom,
        },
        tabBarActiveTintColor: '#00e475',
        tabBarInactiveTintColor: '#c6c6ca',
      }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: '首页',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={getPlatformIcon('house')}
              type="hierarchical"
              tintColor={color}
              size={22}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="categories"
        options={{
          title: '分类',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={getPlatformIcon('grid')}
              type="hierarchical"
              tintColor={color}
              size={22}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="documents"
        options={{
          title: '文档',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={getPlatformIcon('document')}
              type="hierarchical"
              tintColor={color}
              size={22}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: '设置',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={getPlatformIcon('gear')}
              type="hierarchical"
              tintColor={color}
              size={22}
            />
          ),
        }}
      />
    </Tabs>
  );
}

function CustomTabBar(props: any) {
  const insets = useSafeAreaInsets();
  const { state, descriptors, navigation } = props;

  const handleNewDocument = () => {
    // Navigate to new document page outside tabs
    const rootNavigation = navigation.getParent?.();
    if (rootNavigation) {
      rootNavigation.navigate('new');
    }
  };

  const renderTabItem = (route: any, index: number) => {
    const { options } = descriptors[route.key];
    const isFocused = state.index === index;

    const onPress = () => {
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
      });

      if (!isFocused && !event.defaultPrevented) {
        navigation.navigate(route.name);
      }
    };

    const color = isFocused ? '#00e475' : '#c6c6ca';

    return (
      <Pressable
        key={route.key}
        onPress={onPress}
        className="flex-col items-center justify-center h-16"
      >
        {options.tabBarIcon && options.tabBarIcon({ color })}
        <Text
          className={`text-xs mt-1 ${isFocused ? 'text-primary font-medium' : 'text-on-surface-variant'}`}
        >
          {options.title || route.name}
        </Text>
      </Pressable>
    );
  };

  return (
    <View
      className="bg-surface-variant/60 flex-row items-center justify-around"
      style={{
        height: 60 + insets.bottom,
        paddingBottom: insets.bottom,
        borderTopWidth: 0,
      }}
    >
      {/* Tab: 首页 */}
      {renderTabItem(state.routes[0], 0)}

      {/* Tab: 分类 */}
      {renderTabItem(state.routes[1], 1)}

      {/* FAB */}
      <Pressable
        onPress={handleNewDocument}
        className="absolute -top-6 left-1/2 w-14 h-14 rounded items-center justify-center z-10"
        style={{
          backgroundColor: '#00e475',
          transform: [{ translateX: -28 }],
          shadowColor: '#00e475',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 6,
        }}
      >
        <SymbolView
          name={getPlatformIcon('plus')}
          type="hierarchical"
          tintColor="#00210b"
          size={28}
        />
      </Pressable>

      {/* FAB 空位 */}
      <View className="w-14 h-16" />

      {/* Tab: 文档 */}
      {renderTabItem(state.routes[2], 2)}

      {/* Tab: 设置 */}
      {renderTabItem(state.routes[3], 3)}
    </View>
  );
}
