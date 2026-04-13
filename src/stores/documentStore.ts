import { create } from 'zustand';
import { createDefaultBlock, createDefaultDocument } from '../lib/defaults';
import type { ViewMode, WritingBlock, WritingDocument } from '../types/models';
import { fileService } from '../services/storage';
import { explanationProviderRegistry, translationProviderRegistry } from '../services/providers';
import { useSettingsStore } from './settingsStore';
import { useGlossaryStore } from './glossaryStore';
import { exportMarkdown } from '../parsers/markdownBilingual';
import { save } from '@tauri-apps/plugin-dialog';
import { writeTextFile } from '@tauri-apps/plugin-fs';
import { invoke } from '@tauri-apps/api/core';

const translationTimers = new Map<string, ReturnType<typeof setTimeout>>();
const punctuations = ['。', '！', '？', '.', '!', '?', ';', '；'];

interface DocumentState {
  document: WritingDocument;
  filePath?: string;
  viewMode: ViewMode;
  isPolishing: boolean;
  openDocument: () => Promise<void>;
  newDocument: () => Promise<void>;
  saveDocument: () => Promise<void>;
  updateBlockZh: (blockId: string, zhText: string, composing: boolean) => void;
  addBlock: () => void;
  setViewMode: (mode: ViewMode) => void;
  polishDocument: () => Promise<void>;
  explainBlock: (blockId: string) => Promise<void>;
  exportDocument: (mode: 'bilingual' | 'zh' | 'en' | 'pdf') => Promise<void>;
  syncNotesCreate: () => Promise<void>;
  syncNotesAppendByTitle: (title: string) => Promise<void>;
}

export const useDocumentStore = create<DocumentState>((set, get) => ({
  document: createDefaultDocument(),
  filePath: undefined,
  viewMode: 'bilingual',
  isPolishing: false,
  async openDocument() {
    const { path, doc } = await fileService.openDocument();
    set({ document: doc, filePath: path });
  },
  async newDocument() {
    const document = createDefaultDocument();
    const filePath = await fileService.newDocument(document);
    set({ document, filePath });
  },
  async saveDocument() {
    const { filePath, document } = get();
    if (!filePath) {
      const path = await fileService.newDocument(document);
      set({ filePath: path });
      return;
    }
    await fileService.saveDocument(filePath, document);
  },
  updateBlockZh(blockId, zhText, composing) {
    const document = get().document;
    const now = new Date().toISOString();
    const blocks = document.blocks.map((block) =>
      block.id === blockId ? { ...block, zhText, updatedAt: now, translating: !composing } : block,
    );
    const nextDoc = { ...document, blocks, updatedAt: now };
    set({ document: nextDoc });

    const { debounceMs, translationProvider, tone } = useSettingsStore.getState().settings;
    if (composing) return;

    const triggerNow = punctuations.some((p) => zhText.endsWith(p));
    const existing = translationTimers.get(blockId);
    if (existing) clearTimeout(existing);

    const timer = setTimeout(async () => {
      const block = get().document.blocks.find((b) => b.id === blockId);
      if (!block) return;
      const glossary = useGlossaryStore.getState().entries;
      const provider = translationProviderRegistry[translationProvider];
      try {
        const translated = await provider.translateBlock({ block, glossary, tone });
        const updated = get().document.blocks.map((b) =>
          b.id === blockId
            ? {
                ...b,
                enTextDraft: translated.draft,
                glossaryApplied: translated.glossaryApplied,
                translationError: undefined,
                translating: false,
                updatedAt: new Date().toISOString(),
              }
            : b,
        );
        set((state) => ({ document: { ...state.document, blocks: updated, updatedAt: new Date().toISOString() } }));
      } catch (error) {
        const message = error instanceof Error ? error.message : 'translate failed';
        const updated = get().document.blocks.map((b) =>
          b.id === blockId ? { ...b, translating: false, translationError: message } : b,
        );
        set((state) => ({ document: { ...state.document, blocks: updated } }));
      }
      if (get().filePath) {
        await get().saveDocument();
      }
    }, triggerNow ? 80 : debounceMs);

    translationTimers.set(blockId, timer);
  },
  addBlock() {
    set((state) => ({
      document: {
        ...state.document,
        blocks: [...state.document.blocks, createDefaultBlock(state.document.blocks.length)],
        updatedAt: new Date().toISOString(),
      },
    }));
  },
  setViewMode(viewMode) {
    set({ viewMode });
  },
  async polishDocument() {
    set({ isPolishing: true });
    const { translationProvider } = useSettingsStore.getState().settings;
    const provider = translationProviderRegistry[translationProvider];
    const result = await provider.polishDocument({ document: get().document });
    const blocks = get().document.blocks.map((b) => ({ ...b, enTextFinal: result.blockFinalMap[b.id] || b.enTextFinal }));
    set((state) => ({ document: { ...state.document, blocks }, isPolishing: false }));
  },
  async explainBlock(blockId) {
    const block = get().document.blocks.find((b) => b.id === blockId);
    if (!block || !block.enTextDraft) return;
    if (block.explanationCache && block.explanationCache.draftEn === block.enTextDraft) return;
    const { explanationProvider } = useSettingsStore.getState().settings;
    const provider = explanationProviderRegistry[explanationProvider];
    const explained = await provider.explainBlock({ sourceZh: block.zhText, draftEn: block.enTextDraft });
    set((state) => ({
      document: {
        ...state.document,
        blocks: state.document.blocks.map((b) =>
          b.id === blockId ? { ...b, explanationCache: { ...explained, updatedAt: new Date().toISOString() } } : b,
        ),
      },
    }));
  },
  async exportDocument(mode) {
    const document = get().document;
    if (mode === 'pdf') {
      const path = await save({ filters: [{ name: 'PDF', extensions: ['pdf'] }] });
      if (!path) return;
      const html = `<h1>${document.title}</h1>${document.blocks.map((b) => `<p>${b.zhText}<br/><em>${b.enTextFinal || b.enTextDraft}</em></p>`).join('')}`;
      await invoke('export_pdf_from_html', { path, html });
      return;
    }

    const path = await save({ filters: [{ name: 'Markdown', extensions: ['md'] }] });
    if (!path) return;
    await writeTextFile(path, exportMarkdown(document, mode));
  },
  async syncNotesCreate() {
    await invoke('create_note', { title: get().document.title, body: exportMarkdown(get().document, 'bilingual') });
  },
  async syncNotesAppendByTitle(title: string) {
    await invoke('append_to_note_by_title', { title, body: exportMarkdown(get().document, 'bilingual') });
  },
}));
