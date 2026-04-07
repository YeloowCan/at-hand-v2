export type DocumentCategory =
  | 'ID_CARD'
  | 'BANK_CARD'
  | 'SOCIAL_SECURITY'
  | 'DRIVER_LICENSE'
  | 'CONTRACT'
  | 'ADDRESS'
  | 'OTHER';

export interface Attachment {
  id: string;
  filename: string;
  filepath: string;
  mimeType: string;
  size: number;
}

export interface Document {
  id: string;
  title: string;
  content: string;
  category: DocumentCategory;
  tags: string[];
  attachments: Attachment[];
  createdAt: number;
  updatedAt: number;
  lastUsedAt: number | null;
  isDeleted: boolean;
}

export interface CreateDocumentInput {
  title: string;
  content: string;
  category: DocumentCategory;
  tags: string[];
  attachments: Attachment[];
  createdAt: number;
  updatedAt: number;
  lastUsedAt: number | null;
  isDeleted: boolean;
}

export interface UpdateDocumentInput {
  title?: string;
  content?: string;
  category?: DocumentCategory;
  tags?: string[];
  attachments?: Attachment[];
  updatedAt?: number;
  lastUsedAt?: number | null;
  isDeleted?: boolean;
}
