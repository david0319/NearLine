import { open, save } from '@tauri-apps/plugin-dialog';
import { readTextFile, writeTextFile } from '@tauri-apps/plugin-fs';
import { Store } from '@tauri-apps/plugin-store';
import type { AppSettings, GlossaryEntry, WritingDocument } from '../types/models';
import { defaultSettings } from '../lib/defaults';
import { parseBilingualMarkdown, serializeBilingualMarkdown } from '../parsers/markdownBilingual';

const settingsStore = new Store('.nearline-settings.json');
const glossaryStore = new Store('.nearline-glossary.json');

export const fileService = {
  async newDocument(doc: WritingDocument): Promise<string> {
    const path = await save({ filters: [{ name: 'Markdown', extensions: ['md'] }], defaultPath: `${doc.title}.md` });
    if (!path) throw new Error('Save cancelled');
    await writeTextFile(path, serializeBilingualMarkdown(doc));
    return path;
  },
  async saveDocument(path: string, doc: WritingDocument): Promise<void> {
    await writeTextFile(path, serializeBilingualMarkdown(doc));
  },
  async openDocument(): Promise<{ path: string; doc: WritingDocument }> {
    const path = await open({ filters: [{ name: 'Markdown', extensions: ['md'] }], multiple: false });
    if (!path || Array.isArray(path)) throw new Error('Open cancelled');
    const raw = await readTextFile(path);
    return { path, doc: parseBilingualMarkdown(raw) };
  },
};

export const settingsService = {
  async load(): Promise<AppSettings> {
    const v = await settingsStore.get<AppSettings>('settings');
    return v ?? defaultSettings;
  },
  async save(settings: AppSettings): Promise<void> {
    await settingsStore.set('settings', settings);
    await settingsStore.save();
  },
};

export const glossaryService = {
  async load(): Promise<GlossaryEntry[]> {
    const v = await glossaryStore.get<GlossaryEntry[]>('glossary');
    return v ?? [];
  },
  async save(entries: GlossaryEntry[]): Promise<void> {
    await glossaryStore.set('glossary', entries);
    await glossaryStore.save();
  },
};
