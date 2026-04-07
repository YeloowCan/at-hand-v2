import { create } from 'zustand';

interface UIState {
  // Search
  recentSearches: string[];
  addRecentSearch: (query: string) => void;
  removeRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;

  // Modals
  isSearchModalVisible: boolean;
  setSearchModalVisible: (visible: boolean) => void;

  // Loading states
  isGlobalLoading: boolean;
  setGlobalLoading: (loading: boolean) => void;

  // Selected category filter
  selectedCategory: string | null;
  setSelectedCategory: (category: string | null) => void;
}

const MAX_RECENT_SEARCHES = 5;

export const useUIStore = create<UIState>((set) => ({
  recentSearches: [],

  addRecentSearch: (query: string): void => {
    set((state) => {
      // Remove if already exists
      const filtered = state.recentSearches.filter((q) => q !== query);
      // Add to front, limit to max
      const updated = [query, ...filtered].slice(0, MAX_RECENT_SEARCHES);
      return { recentSearches: updated };
    });
  },

  removeRecentSearch: (query: string): void => {
    set((state) => ({
      recentSearches: state.recentSearches.filter((q) => q !== query),
    }));
  },

  clearRecentSearches: (): void => {
    set({ recentSearches: [] });
  },

  isSearchModalVisible: false,
  setSearchModalVisible: (visible: boolean): void => {
    set({ isSearchModalVisible: visible });
  },

  isGlobalLoading: false,
  setGlobalLoading: (loading: boolean): void => {
    set({ isGlobalLoading: loading });
  },

  selectedCategory: null,
  setSelectedCategory: (category: string | null): void => {
    set({ selectedCategory: category });
  },
}));
