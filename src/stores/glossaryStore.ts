import { create } from 'zustand';
import { glossaryService } from '../services/storage';
import type { GlossaryEntry } from '../types/models';
import { createId } from '../lib/id';

interface GlossaryState {
  entries: GlossaryEntry[];
  query: string;
  hydrate: () => Promise<void>;
  setQuery: (q: string) => void;
  addEntry: (entry: Omit<GlossaryEntry, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateEntry: (entry: GlossaryEntry) => Promise<void>;
  removeEntry: (id: string) => Promise<void>;
}

export const useGlossaryStore = create<GlossaryState>((set, get) => ({
  entries: [],
  query: '',
  async hydrate() {
    const entries = await glossaryService.load();
    set({ entries });
  },
  setQuery(query) {
    set({ query });
  },
  async addEntry(data) {
    const now = new Date().toISOString();
    const entry: GlossaryEntry = { ...data, id: createId('gls'), createdAt: now, updatedAt: now };
    const entries = [...get().entries, entry];
    set({ entries });
    await glossaryService.save(entries);
  },
  async updateEntry(entry) {
    const entries = get().entries.map((item) => (item.id === entry.id ? { ...entry, updatedAt: new Date().toISOString() } : item));
    set({ entries });
    await glossaryService.save(entries);
  },
  async removeEntry(id) {
    const entries = get().entries.filter((item) => item.id !== id);
    set({ entries });
    await glossaryService.save(entries);
  },
}));
