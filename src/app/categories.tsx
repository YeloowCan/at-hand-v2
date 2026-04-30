import { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import {
  useCategoryStore,
  AVAILABLE_ICONS,
  type CustomCategory,
} from '@/store/categoryStore';
import { getPlatformIcon, type IconName } from '@/utils/icons';

export default function CategoriesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const categories = useCategoryStore((state) => state.categories);
  const addCategory = useCategoryStore((state) => state.addCategory);
  const removeCategory = useCategoryStore((state) => state.removeCategory);
  const updateCategory = useCategoryStore((state) => state.updateCategory);

  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CustomCategory | null>(null);
  const [newLabel, setNewLabel] = useState('');
  const [selectedIcon, setSelectedIcon] = useState<IconName>('key');

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  const handleAddPress = useCallback(() => {
    setNewLabel('');
    setSelectedIcon('key');
    setIsAddModalVisible(true);
  }, []);

  const handleEditPress = useCallback((category: CustomCategory) => {
    setEditingCategory(category);
    setNewLabel(category.label);
    setSelectedIcon(category.iconKey);
    setIsEditModalVisible(true);
  }, []);

  const handleDeletePress = useCallback(
    (category: CustomCategory) => {
      if (category.isDefault) {
        Alert.alert('无法删除', '系统预设分类不可删除');
        return;
      }
      Alert.alert(
        '确认删除',
        `确定要删除分类"${category.label}"吗？\n该分类下的文档将移至"其他"分类。`,
        [
          { text: '取消', style: 'cancel' },
          {
            text: '删除',
            style: 'destructive',
            onPress: () => {
              removeCategory(category.id);
              Alert.alert('已删除', `分类"${category.label}"已删除`);
            },
          },
        ]
      );
    },
    [removeCategory]
  );

  const handleAddConfirm = useCallback(() => {
    if (!newLabel.trim()) {
      Alert.alert('错误', '请输入分类名称');
      return;
    }
    if (newLabel.trim().length > 10) {
      Alert.alert('错误', '分类名称不能超过10个字符');
      return;
    }
    addCategory(newLabel.trim(), selectedIcon);
    setIsAddModalVisible(false);
    Alert.alert('成功', `分类"${newLabel.trim()}"已添加`);
  }, [newLabel, selectedIcon, addCategory]);

  const handleEditConfirm = useCallback(() => {
    if (!editingCategory) return;
    if (!newLabel.trim()) {
      Alert.alert('错误', '请输入分类名称');
      return;
    }
    if (newLabel.trim().length > 10) {
      Alert.alert('错误', '分类名称不能超过10个字符');
      return;
    }
    updateCategory(editingCategory.id, newLabel.trim(), selectedIcon);
    setIsEditModalVisible(false);
    setEditingCategory(null);
    Alert.alert('成功', '分类已更新');
  }, [editingCategory, newLabel, selectedIcon, updateCategory]);

  const renderIconSelector = () => (
    <View className="mb-4">
      <Text className="text-sm text-on-surface-variant mb-2">选择图标</Text>
      <View className="flex-row flex-wrap gap-2">
        {AVAILABLE_ICONS.map((icon) => (
          <Pressable
            key={icon.key}
            onPress={() => setSelectedIcon(icon.key)}
            className={`w-12 h-12 rounded-xl items-center justify-center ${
              selectedIcon === icon.key
                ? 'bg-primary'
                : 'bg-surface-container-high border border-outline-variant/30'
            }`}
          >
            <SymbolView
              name={getPlatformIcon(icon.key)}
              type="hierarchical"
              tintColor={selectedIcon === icon.key ? '#f8f7ff' : '#0056d2'}
              size={24}
            />
          </Pressable>
        ))}
      </View>
    </View>
  );

  const renderAddModal = () => (
    <Modal
      visible={isAddModalVisible}
      transparent
      animationType="fade"
      onRequestClose={() => setIsAddModalVisible(false)}
    >
      <View
        className="flex-1 bg-background/80 justify-center items-center"
        style={{ paddingTop: insets.top }}
      >
        <View
          className="bg-surface-container-lowest rounded-2xl p-5 w-[85%] max-w-[340px]"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.15,
            shadowRadius: 24,
            elevation: 8,
          }}
        >
          <Text className="text-xl font-semibold text-on-surface text-center mb-4">
            添加分类
          </Text>

          <View className="mb-4">
            <Text className="text-sm text-on-surface-variant mb-2">分类名称</Text>
            <TextInput
              value={newLabel}
              onChangeText={setNewLabel}
              placeholder="输入分类名称"
              placeholderTextColor="#abb3b7"
              maxLength={10}
              className="bg-surface-container-high rounded-xl px-4 py-3 text-base text-on-surface border border-outline-variant/30"
            />
            <Text className="text-xs text-on-surface-variant mt-1 text-right">
              {newLabel.length}/10
            </Text>
          </View>

          {renderIconSelector()}

          <View className="flex-row gap-3 mt-2">
            <Pressable
              onPress={() => setIsAddModalVisible(false)}
              className="flex-1 bg-surface-container-high rounded-xl py-3 items-center"
            >
              <Text className="text-base text-on-surface">取消</Text>
            </Pressable>
            <Pressable
              onPress={handleAddConfirm}
              className="flex-1 bg-primary rounded-xl py-3 items-center"
            >
              <Text className="text-base text-on-primary font-medium">添加</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );

  const renderEditModal = () => (
    <Modal
      visible={isEditModalVisible}
      transparent
      animationType="fade"
      onRequestClose={() => setIsEditModalVisible(false)}
    >
      <View
        className="flex-1 bg-background/80 justify-center items-center"
        style={{ paddingTop: insets.top }}
      >
        <View
          className="bg-surface-container-lowest rounded-2xl p-5 w-[85%] max-w-[340px]"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.15,
            shadowRadius: 24,
            elevation: 8,
          }}
        >
          <Text className="text-xl font-semibold text-on-surface text-center mb-4">
            编辑分类
          </Text>

          <View className="mb-4">
            <Text className="text-sm text-on-surface-variant mb-2">分类名称</Text>
            <TextInput
              value={newLabel}
              onChangeText={setNewLabel}
              placeholder="输入分类名称"
              placeholderTextColor="#abb3b7"
              maxLength={10}
              className="bg-surface-container-high rounded-xl px-4 py-3 text-base text-on-surface border border-outline-variant/30"
            />
            <Text className="text-xs text-on-surface-variant mt-1 text-right">
              {newLabel.length}/10
            </Text>
          </View>

          {renderIconSelector()}

          <View className="flex-row gap-3 mt-2">
            <Pressable
              onPress={() => setIsEditModalVisible(false)}
              className="flex-1 bg-surface-container-high rounded-xl py-3 items-center"
            >
              <Text className="text-base text-on-surface">取消</Text>
            </Pressable>
            <Pressable
              onPress={handleEditConfirm}
              className="flex-1 bg-primary rounded-xl py-3 items-center"
            >
              <Text className="text-base text-on-primary font-medium">保存</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );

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
        <Text className="text-lg font-semibold text-on-surface">分类管理</Text>
      </View>

      <ScrollView className="flex-1">
        {/* Info Section */}
        <View className="px-4 py-4">
          <View className="flex-row items-start gap-2 bg-surface-container-lowest rounded-xl p-3">
            <SymbolView
              name={getPlatformIcon('info')}
              type="hierarchical"
              tintColor="#0056d2"
              size={18}
            />
            <Text className="text-sm text-on-surface-variant flex-1">
              点击分类可编辑，长按可删除。系统预设分类不可删除。
            </Text>
          </View>
        </View>

        {/* Categories List */}
        <View className="px-4">
          <Text className="text-sm font-semibold text-primary mb-2">所有分类</Text>

          <View className="bg-surface-container-lowest rounded-xl">
            {categories
              .sort((a, b) => a.order - b.order)
              .map((category, index) => (
                <Pressable
                  key={category.id}
                  onPress={() => handleEditPress(category)}
                  onLongPress={() => handleDeletePress(category)}
                  className={`flex-row items-center justify-between px-4 py-3.5 ${
                    index < categories.length - 1
                      ? 'border-b border-outline-variant/10'
                      : ''
                  }`}
                  style={{ opacity: category.isDefault ? 1 : 0.95 }}
                >
                  <View className="flex-row items-center shrink">
                    <View className="w-10 h-10 bg-surface-container-high rounded-xl items-center justify-center mr-3">
                      <SymbolView
                        name={getPlatformIcon(category.iconKey)}
                        type="hierarchical"
                        tintColor="#0056d2"
                        size={22}
                      />
                    </View>
                    <View className="shrink">
                      <Text className="text-base text-on-surface">
                        {category.label}
                      </Text>
                      <Text className="text-xs text-on-surface-variant mt-0.5">
                        {category.isDefault ? '系统预设' : '自定义'}
                      </Text>
                    </View>
                  </View>
                  <View className="flex-row items-center gap-2">
                    {!category.isDefault && (
                      <Pressable
                        onPress={() => handleDeletePress(category)}
                        className="w-8 h-8 rounded-lg items-center justify-center"
                      >
                        <SymbolView
                          name={getPlatformIcon('trash')}
                          type="hierarchical"
                          tintColor="#9f403d"
                          size={18}
                        />
                      </Pressable>
                    )}
                    <SymbolView
                      name={getPlatformIcon('chevronRight')}
                      type="hierarchical"
                      tintColor="#abb3b7"
                      size={18}
                    />
                  </View>
                </Pressable>
              ))}
          </View>
        </View>

        {/* Add Button */}
        <View className="px-4 mt-6 mb-8">
          <Pressable
            onPress={handleAddPress}
            className="flex-row items-center justify-center bg-surface-container-lowest rounded-xl py-4 border border-outline-variant/30"
          >
            <SymbolView
              name={getPlatformIcon('add')}
              type="hierarchical"
              tintColor="#0056d2"
              size={22}
            />
            <Text className="text-base text-primary font-medium ml-2">
              添加新分类
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {renderAddModal()}
      {renderEditModal()}
    </View>
  );
}