import { useDocumentStore } from '../stores/documentStore';
import { BlockEditor } from './BlockEditor';
import { Button, Input } from './ui';

export const EditorView = () => {
  const { document, viewMode, addBlock } = useDocumentStore();
  const showZh = viewMode === 'bilingual' || viewMode === 'zh-only';
  const showDraft = viewMode === 'bilingual' || viewMode === 'en-draft';
  const showFinal = viewMode === 'en-final';

  return (
    <div className="p-4">
      <Input value={document.title} readOnly className="mb-4 text-lg font-semibold" />
      {document.blocks.map((block) => (
        <BlockEditor key={block.id} block={block} showZh={showZh} showDraft={showDraft} showFinal={showFinal} />
      ))}
      <Button onClick={addBlock}>+ 新增段落</Button>
    </div>
  );
};
