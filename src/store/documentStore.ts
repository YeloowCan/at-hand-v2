/**
 * Document Store - UI state management backed by SQLite Repository
 *
 * This store serves as:
 * - UI state cache (documents list for rendering)
 * - Async operation wrapper around documentRepository
 * - Loading/error state management
 *
 * All CRUD operations call repository functions (SQLite + AES-256 encryption).
 */

import { create } from 'zustand';
import type {
  Document,
  DocumentCategory,
  CreateDocumentInput,
  UpdateDocumentInput,
} from '@/features/document/types';
import * as repo from '@/features/document/documentRepository';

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

  // Query operations (async, call repository)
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
    set({ isLoading: true, error: null });
    try {
      const newDoc = await repo.createDocument(input);
      // Refresh documents list
      const docs = await repo.listDocuments();
      set({ documents: docs, isLoading: false });
      return newDoc;
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to create document',
        isLoading: false,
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
    set({ isLoading: true, error: null });
    try {
      await repo.updateDocument(id, updates);
      // Refresh documents list
      const docs = await repo.listDocuments();
      set({ documents: docs, isLoading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to update document',
        isLoading: false,
      });
      throw err;
    }
  },

  softDeleteDocument: async (id: string): Promise<void> => {
    set({ isLoading: true, error: null });
    try {
      await repo.softDeleteDocument(id);
      // Refresh both lists
      const [docs, deletedDocs] = await Promise.all([
        repo.listDocuments(),
        repo.listDeletedDocuments(),
      ]);
      set({ documents: docs, deletedDocuments: deletedDocs, isLoading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to delete document',
        isLoading: false,
      });
      throw err;
    }
  },

  restoreDocument: async (id: string): Promise<void> => {
    set({ isLoading: true, error: null });
    try {
      await repo.restoreDocument(id);
      // Refresh both lists
      const [docs, deletedDocs] = await Promise.all([
        repo.listDocuments(),
        repo.listDeletedDocuments(),
      ]);
      set({ documents: docs, deletedDocuments: deletedDocs, isLoading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to restore document',
        isLoading: false,
      });
      throw err;
    }
  },

  permanentDeleteDocument: async (id: string): Promise<void> => {
    set({ isLoading: true, error: null });
    try {
      await repo.permanentDeleteDocument(id);
      // Refresh deleted documents list
      const deletedDocs = await repo.listDeletedDocuments();
      set({ deletedDocuments: deletedDocs, isLoading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to permanently delete',
        isLoading: false,
      });
      throw err;
    }
  },

  listDocuments: async (category?: DocumentCategory): Promise<Document[]> => {
    try {
      const docs = await repo.listDocuments(category);
      set({ documents: docs });
      return docs;
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : 'Failed to list documents',
      });
      return [];
    }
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
      return await repo.searchDocuments(query);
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