import { useState } from 'react';
import { Button, Select } from './ui';
import { useDocumentStore } from '../stores/documentStore';

export const Toolbar = () => {
  const { newDocument, openDocument, saveDocument, exportDocument, polishDocument, viewMode, setViewMode, syncNotesCreate, syncNotesAppendByTitle, isPolishing } = useDocumentStore();
  const [appendTitle, setAppendTitle] = useState('');

  return (
    <div className="sticky top-0 z-10 flex items-center gap-2 border-b bg-white p-2">
      <Button onClick={() => void newDocument()}>New</Button>
      <Button onClick={() => void openDocument()}>Open</Button>
      <Button onClick={() => void saveDocument()}>Save</Button>
      <Button onClick={() => void exportDocument('bilingual')}>Export 雙語</Button>
      <Button onClick={() => void exportDocument('zh')}>Export 中文</Button>
      <Button onClick={() => void exportDocument('en')}>Export 英文</Button>
      <Button onClick={() => void exportDocument('pdf')}>Export PDF</Button>
      <Button disabled={isPolishing} onClick={() => void polishDocument()}>全文優化</Button>
      <Button onClick={() => void syncNotesCreate()}>Create Note</Button>
      <input className="rounded border px-2 py-1 text-xs" placeholder="append title" value={appendTitle} onChange={(e) => setAppendTitle(e.target.value)} />
      <Button onClick={() => void syncNotesAppendByTitle(appendTitle)}>Append by title</Button>
      <Select value={viewMode} onChange={(e) => setViewMode(e.target.value as never)}>
        <option value="bilingual">雙語</option>
        <option value="zh-only">只看中文</option>
        <option value="en-draft">英文草稿</option>
        <option value="en-final">最終英文</option>
      </Select>
    </div>
  );
};
