// 预设分类类型（用于向后兼容）
export type DocumentCategory =
  | 'ID_CARD'
  | 'BANK_CARD'
  | 'SOCIAL_SECURITY'
  | 'DRIVER_LICENSE'
  | 'CONTRACT'
  | 'ADDRESS'
  | 'OTHER';

// 分类可以是预设类型或自定义分类ID
export type CategoryId = string;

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
  category: CategoryId;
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
  category: CategoryId;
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
  category?: CategoryId;
  tags?: string[];
  attachments?: Attachment[];
  updatedAt?: number;
  lastUsedAt?: number | null;
  isDeleted?: boolean;
}
