export type BlockType = 'heading' | 'paragraph' | 'list' | 'bold' | 'code';

export interface ExplanationCache {
  sourceZh: string;
  draftEn: string;
  whyThisTranslation: string;
  moreNatural: string;
  moreFormal: string;
  commonMistakes: string;
  updatedAt: string;
}

export interface WritingBlock {
  id: string;
  order: number;
  type: BlockType;
  zhText: string;
  enTextDraft: string;
  enTextFinal: string;
  glossaryApplied: string[];
  explanationCache?: ExplanationCache;
  lockedFinal?: boolean;
  translationError?: string;
  translating?: boolean;
  updatedAt: string;
}

export interface NotesSyncMeta {
  lastSyncedAt?: string;
  lastNoteTitle?: string;
  lastStatus?: 'success' | 'error';
  lastError?: string;
}

export interface DocumentMeta {
  id: string;
  title: string;
  filePath?: string;
  updatedAt: string;
}

export interface WritingDocument {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  sourceLanguage: 'zh-Hant' | 'zh-Hans';
  targetLanguage: 'en';
  blocks: WritingBlock[];
  notesSyncMeta?: NotesSyncMeta;
  exportMeta?: {
    lastExportAt?: string;
    lastExportType?: 'bilingual' | 'zh' | 'en';
  };
}

export interface GlossaryEntry {
  id: string;
  sourceZh: string;
  targetEn: string;
  category: string;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  translationProvider: 'mock' | 'openai' | 'deepl';
  explanationProvider: 'mock' | 'openai';
  debounceMs: number;
  tone: 'neutral' | 'concise' | 'business' | 'formal';
  apiKeys: {
    openai?: string;
    deepl?: string;
  };
  notes: {
    defaultFolder: string;
  };
}

export type ViewMode = 'bilingual' | 'zh-only' | 'en-draft' | 'en-final';
