import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { IconName } from '@/utils/icons';

export interface CustomCategory {
  id: string;
  label: string;
  iconKey: IconName;
  isDefault: boolean; // 标记是否为预设分类（不可删除）
  order: number; // 排序
}

// 预设分类（系统默认，不可删除）
const DEFAULT_CATEGORIES: CustomCategory[] = [
  { id: 'ID_CARD', label: '证件', iconKey: 'personBadgeKey', isDefault: true, order: 0 },
  { id: 'BANK_CARD', label: '银行卡', iconKey: 'creditCard', isDefault: true, order: 1 },
  { id: 'CONTRACT', label: '个人文档', iconKey: 'document', isDefault: true, order: 2 },
  { id: 'OTHER', label: '密码', iconKey: 'key', isDefault: true, order: 3 },
];

// 可选图标列表（用户创建分类时可选择）
export const AVAILABLE_ICONS: { key: IconName; label: string }[] = [
  { key: 'personBadgeKey', label: '证件' },
  { key: 'creditCard', label: '银行卡' },
  { key: 'medicalServices', label: '医疗' },
  { key: 'car', label: '车辆' },
  { key: 'document', label: '文档' },
  { key: 'house', label: '地址' },
  { key: 'key', label: '密码' },
  { key: 'folder', label: '文件夹' },
  { key: 'tag', label: '标签' },
  { key: 'lock', label: '安全' },
  { key: 'shield', label: '防护' },
];

interface CategoryState {
  categories: CustomCategory[];
  addCategory: (label: string, iconKey: IconName) => void;
  removeCategory: (id: string) => void;
  updateCategory: (id: string, label: string, iconKey: IconName) => void;
  reorderCategories: (categories: CustomCategory[]) => void;
  getCategoryById: (id: string) => CustomCategory | undefined;
}

export const useCategoryStore = create<CategoryState>()(
  persist(
    (set, get) => ({
      categories: DEFAULT_CATEGORIES,

      addCategory: (label: string, iconKey: IconName): void => {
        const newId = `custom_${Date.now()}`;
        const maxOrder = Math.max(...get().categories.map((c) => c.order), 0);
        set((state) => ({
          categories: [
            ...state.categories,
            {
              id: newId,
              label,
              iconKey,
              isDefault: false,
              order: maxOrder + 1,
            },
          ],
        }));
      },

      removeCategory: (id: string): void => {
        const category = get().getCategoryById(id);
        if (category?.isDefault) {
          console.warn('Cannot remove default category');
          return;
        }
        set((state) => ({
          categories: state.categories.filter((c) => c.id !== id),
        }));
      },

      updateCategory: (id: string, label: string, iconKey: IconName): void => {
        set((state) => ({
          categories: state.categories.map((c) =>
            c.id === id ? { ...c, label, iconKey } : c
          ),
        }));
      },

      reorderCategories: (categories: CustomCategory[]): void => {
        set({ categories });
      },

      getCategoryById: (id: string): CustomCategory | undefined => {
        return get().categories.find((c) => c.id === id);
      },
    }),
    {
      name: 'category-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);