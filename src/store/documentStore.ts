/**
 * Document Store - UI state management backed by SQLite Repository
 *
 * This store serves as:
 * - UI state cache (documents list for rendering)
 * - Async operation wrapper around documentRepository
 * - Loading/error state management
 *
 * All CRUD operations call repository functions (SQLite + AES-256 encryption).
 * After CRUD, the local cache is patched in place (no full-list refresh).
 */

import { create } from 'zustand';
import type {
  Document,
  DocumentCategory,
  CreateDocumentInput,
  UpdateDocumentInput,
} from '@/features/document/types';
import * as repo from '@/features/document/documentRepository';
import {
  filterDocumentsByCategory,
  searchDocumentsInMemory,
} from '@/features/document/documentQueries';

interface DocumentState {
  documents: Document[];
  deletedDocuments: Document[];
  isLoading: boolean;
  error: string | null;

  // Data loading
  loadDocuments: () => Promise<void>;
  loadDeletedDocuments: () => Promise<void>;

  // CRUD operations (async, call repository)
  createDocument: (input: CreateDocumentInput) => Promise<Document>;
  getDocument: (id: string) => Promise<Document | null>;
  updateDocument: (id: string, updates: UpdateDocumentInput) => Promise<void>;
  softDeleteDocument: (id: string) => Promise<void>;
  restoreDocument: (id: string) => Promise<void>;
  permanentDeleteDocument: (id: string) => Promise<void>;
  clearDeletedDocuments: () => Promise<void>;

  // Query operations (in-memory over cache)
  listDocuments: (category?: DocumentCategory) => Promise<Document[]>;
  listDeletedDocuments: () => Promise<Document[]>;
  searchDocuments: (query: string) => Promise<Document[]>;

  // Usage tracking
  markAsUsed: (id: string) => Promise<void>;

  // Utility
  clearError: () => void;
}

export const useDocumentStore = create<DocumentState>((set, get) => ({
  documents: [],
  deletedDocuments: [],
  isLoading: false,
  error: null,

  loadDocuments: async () => {
    set({ isLoading: true, error: null });
    try {
      const docs = await repo.listDocuments();
      set({ documents: docs, isLoading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to load documents',
        isLoading: false,
      });
    }
  },

  loadDeletedDocuments: async () => {
    try {
      const docs = await repo.listDeletedDocuments();
      set({ deletedDocuments: docs });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to load deleted documents',
      });
    }
  },

  createDocument: async (input: CreateDocumentInput): Promise<Document> => {
    set({ error: null });
    try {
      const newDoc = await repo.createDocument(input);
      set((state) => ({
        documents: filterDocumentsByCategory([newDoc, ...state.documents]),
      }));
      return newDoc;
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to create document',
      });
      throw err;
    }
  },

  getDocument: async (id: string): Promise<Document | null> => {
    try {
      return await repo.getDocument(id);
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to get document',
      });
      return null;
    }
  },

  updateDocument: async (id: string, updates: UpdateDocumentInput): Promise<void> => {
    set({ error: null });
    try {
      await repo.updateDocument(id, updates);
      set((state) => ({
        documents: state.documents.map((doc) =>
          doc.id === id
            ? {
                ...doc,
                ...updates,
                id,
                updatedAt: updates.updatedAt ?? Date.now(),
              }
            : doc
        ),
      }));
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to update document',
      });
      throw err;
    }
  },

  softDeleteDocument: async (id: string): Promise<void> => {
    set({ error: null });
    try {
      await repo.softDeleteDocument(id);
      set((state) => {
        const target = state.documents.find((d) => d.id === id);
        if (!target) {
          return state;
        }
        const deletedDoc = {
          ...target,
          isDeleted: true,
          updatedAt: Date.now(),
        };
        return {
          documents: state.documents.filter((d) => d.id !== id),
          deletedDocuments: [deletedDoc, ...state.deletedDocuments],
        };
      });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to delete document',
      });
      throw err;
    }
  },

  restoreDocument: async (id: string): Promise<void> => {
    set({ error: null });
    try {
      await repo.restoreDocument(id);
      set((state) => {
        const target = state.deletedDocuments.find((d) => d.id === id);
        if (!target) {
          return state;
        }
        const restored = {
          ...target,
          isDeleted: false,
          updatedAt: Date.now(),
        };
        return {
          deletedDocuments: state.deletedDocuments.filter((d) => d.id !== id),
          documents: filterDocumentsByCategory([restored, ...state.documents]),
        };
      });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to restore document',
      });
      throw err;
    }
  },

  permanentDeleteDocument: async (id: string): Promise<void> => {
    set({ error: null });
    try {
      await repo.permanentDeleteDocument(id);
      set((state) => ({
        deletedDocuments: state.deletedDocuments.filter((d) => d.id !== id),
      }));
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to permanently delete',
      });
      throw err;
    }
  },

  clearDeletedDocuments: async (): Promise<void> => {
    set({ error: null });
    try {
      const ids = get().deletedDocuments.map((d) => d.id);
      await repo.permanentDeleteDocuments(ids);
      set({ deletedDocuments: [] });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to clear trash',
      });
      throw err;
    }
  },

  listDocuments: async (category?: DocumentCategory): Promise<Document[]> => {
    const docs = filterDocumentsByCategory(get().documents, category);
    return docs;
  },

  listDeletedDocuments: async (): Promise<Document[]> => {
    try {
      const docs = await repo.listDeletedDocuments();
      set({ deletedDocuments: docs });
      return docs;
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to list deleted documents',
      });
      return [];
    }
  },

  searchDocuments: async (query: string): Promise<Document[]> => {
    try {
      if (get().documents.length === 0) {
        await get().loadDocuments();
      }
      return searchDocumentsInMemory(get().documents, query);
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to search documents',
      });
      return [];
    }
  },

  markAsUsed: async (id: string): Promise<void> => {
    try {
      await repo.markAsUsed(id);
      // Update the document in local cache
      const docs = get().documents.map((doc) =>
        doc.id === id ? { ...doc, lastUsedAt: Date.now() } : doc
      );
      set({ documents: docs });
    } catch (err) {
      // Non-critical error, don't show to user
      console.warn('[DocumentStore] markAsUsed failed:', err);
    }
  },

  clearError: () => set({ error: null }),
}));
