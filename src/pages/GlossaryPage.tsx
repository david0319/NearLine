import { useMemo, useState } from 'react';
import { useGlossaryStore } from '../stores/glossaryStore';
import { Button, Input } from '../components/ui';

export const GlossaryPage = () => {
  const { entries, query, setQuery, addEntry, removeEntry } = useGlossaryStore();
  const [form, setForm] = useState({ sourceZh: '', targetEn: '', category: '', note: '' });
  const filtered = useMemo(
    () => entries.filter((e) => [e.sourceZh, e.targetEn, e.category, e.note].join(' ').toLowerCase().includes(query.toLowerCase())),
    [entries, query],
  );

  return (
    <div className="space-y-3 p-4">
      <h2 className="text-xl font-semibold">Glossary</h2>
      <Input placeholder="search" value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="grid grid-cols-4 gap-2">
        <Input placeholder="source_zh" value={form.sourceZh} onChange={(e) => setForm({ ...form, sourceZh: e.target.value })} />
        <Input placeholder="target_en" value={form.targetEn} onChange={(e) => setForm({ ...form, targetEn: e.target.value })} />
        <Input placeholder="category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
        <Input placeholder="note" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
      </div>
      <Button onClick={() => void addEntry(form)}>新增術語</Button>
      {filtered.map((entry) => (
        <div key={entry.id} className="flex items-center justify-between rounded border p-2 text-sm">
          <div>{entry.sourceZh} → {entry.targetEn} ({entry.category}) - {entry.note}</div>
          <Button onClick={() => void removeEntry(entry.id)}>Delete</Button>
        </div>
      ))}
    </div>
  );
};
