import { create } from 'zustand';
import type {
  Document,
  DocumentCategory,
  CreateDocumentInput,
  UpdateDocumentInput,
} from '@/features/document/types';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

interface DocumentState {
  documents: Document[];
  deletedDocuments: Document[];
  isLoading: boolean;

  // CRUD operations
  createDocument: (input: CreateDocumentInput) => Promise<Document>;
  getDocument: (id: string) => Document | undefined;
  updateDocument: (id: string, updates: UpdateDocumentInput) => Promise<void>;
  softDeleteDocument: (id: string) => void;
  restoreDocument: (id: string) => void;
  permanentDeleteDocument: (id: string) => void;

  // Query operations
  listDocuments: (category?: DocumentCategory) => Document[];
  listDeletedDocuments: () => Document[];
  searchDocuments: (query: string) => Document[];

  // Usage tracking
  markAsUsed: (id: string) => void;
}

export const useDocumentStore = create<DocumentState>((set, get) => ({
  documents: [],
  deletedDocuments: [],
  isLoading: false,

  createDocument: async (input: CreateDocumentInput): Promise<Document> => {
    const newDocument: Document = {
      ...input,
      id: generateId(),
    };

    set((state) => ({
      documents: [newDocument, ...state.documents],
    }));

    return newDocument;
  },

  getDocument: (id: string): Document | undefined => {
    return get().documents.find((doc) => doc.id === id && !doc.isDeleted);
  },

  updateDocument: async (id: string, updates: UpdateDocumentInput): Promise<void> => {
    set((state) => ({
      documents: state.documents.map((doc) =>
        doc.id === id ? { ...doc, ...updates } : doc
      ),
    }));
  },

  softDeleteDocument: (id: string): void => {
    set((state) => {
      const doc = state.documents.find((d) => d.id === id);
      if (!doc) return state;

      return {
        documents: state.documents.filter((d) => d.id !== id),
        deletedDocuments: [{ ...doc, isDeleted: true }, ...state.deletedDocuments],
      };
    });
  },

  restoreDocument: (id: string): void => {
    set((state) => {
      const doc = state.deletedDocuments.find((d) => d.id === id);
      if (!doc) return state;

      return {
        deletedDocuments: state.deletedDocuments.filter((d) => d.id !== id),
        documents: [{ ...doc, isDeleted: false }, ...state.documents],
      };
    });
  },

  permanentDeleteDocument: (id: string): void => {
    set((state) => ({
      deletedDocuments: state.deletedDocuments.filter((d) => d.id !== id),
    }));
  },

  listDocuments: (category?: DocumentCategory): Document[] => {
    const { documents } = get();
    let filtered = documents.filter((doc) => !doc.isDeleted);

    if (category) {
      filtered = filtered.filter((doc) => doc.category === category);
    }

    // Sort by lastUsedAt, most recent first, then by updatedAt
    return filtered.sort((a, b) => {
      const aTime = a.lastUsedAt || a.updatedAt;
      const bTime = b.lastUsedAt || b.updatedAt;
      return bTime - aTime;
    });
  },

  listDeletedDocuments: (): Document[] => {
    return get().deletedDocuments.sort((a, b) => b.updatedAt - a.updatedAt);
  },

  searchDocuments: (query: string): Document[] => {
    const { documents } = get();
    const lowerQuery = query.toLowerCase().trim();

    if (!lowerQuery) return [];

    return documents
      .filter(
        (doc) =>
          !doc.isDeleted &&
          (doc.title.toLowerCase().includes(lowerQuery) ||
            doc.content.toLowerCase().includes(lowerQuery) ||
            doc.tags.some((tag) => tag.toLowerCase().includes(lowerQuery)))
      )
      .sort((a, b) => b.updatedAt - a.updatedAt);
  },

  markAsUsed: (id: string): void => {
    set((state) => ({
      documents: state.documents.map((doc) =>
        doc.id === id ? { ...doc, lastUsedAt: Date.now() } : doc
      ),
    }));
  },
}));
