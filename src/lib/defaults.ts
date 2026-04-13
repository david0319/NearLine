import type { AppSettings, WritingBlock, WritingDocument } from '../types/models';
import { createId } from './id';

export const defaultSettings: AppSettings = {
  translationProvider: 'mock',
  explanationProvider: 'mock',
  debounceMs: 1000,
  tone: 'neutral',
  apiKeys: {},
  notes: {
    defaultFolder: 'Notes',
  },
};

export const createDefaultBlock = (order = 0): WritingBlock => {
  const now = new Date().toISOString();
  return {
    id: createId('blk'),
    order,
    type: 'paragraph',
    zhText: '',
    enTextDraft: '',
    enTextFinal: '',
    glossaryApplied: [],
    updatedAt: now,
  };
};

export const createDefaultDocument = (): WritingDocument => {
  const now = new Date().toISOString();
  return {
    id: createId('doc'),
    title: 'Untitled',
    createdAt: now,
    updatedAt: now,
    sourceLanguage: 'zh-Hant',
    targetLanguage: 'en',
    blocks: [createDefaultBlock(0)],
  };
};
