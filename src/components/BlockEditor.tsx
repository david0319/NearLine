import { useState } from 'react';
import type { WritingBlock } from '../types/models';
import { Card, Textarea } from './ui';
import { useDocumentStore } from '../stores/documentStore';

export const BlockEditor = ({ block, showZh, showDraft, showFinal }: { block: WritingBlock; showZh: boolean; showDraft: boolean; showFinal: boolean }) => {
  const updateBlockZh = useDocumentStore((s) => s.updateBlockZh);
  const explainBlock = useDocumentStore((s) => s.explainBlock);
  const [composing, setComposing] = useState(false);

  return (
    <Card className="mb-3">
      {showZh && (
        <Textarea
          value={block.zhText}
          placeholder="輸入中文..."
          onCompositionStart={() => setComposing(true)}
          onCompositionEnd={(e) => {
            setComposing(false);
            updateBlockZh(block.id, e.currentTarget.value, false);
          }}
          onChange={(e) => updateBlockZh(block.id, e.target.value, composing)}
        />
      )}
      {showDraft && (
        <div className="mt-2 rounded bg-accent p-2 text-sm" onMouseEnter={() => void explainBlock(block.id)}>
          <div className="text-xs text-slate-500">EN DRAFT {block.translating ? 'Translating...' : ''}</div>
          <div>{block.enTextDraft || '...'}</div>
          {block.translationError && <div className="text-xs text-red-500">{block.translationError}</div>}
          {block.explanationCache && (
            <div className="mt-2 border-t pt-2 text-xs text-slate-600">
              <div>Why: {block.explanationCache.whyThisTranslation}</div>
              <div>Natural: {block.explanationCache.moreNatural}</div>
              <div>Formal: {block.explanationCache.moreFormal}</div>
              <div>Mistake: {block.explanationCache.commonMistakes}</div>
            </div>
          )}
        </div>
      )}
      {showFinal && (
        <div className="mt-2 rounded bg-slate-50 p-2 text-sm">
          <div className="text-xs text-slate-500">EN FINAL</div>
          {block.enTextFinal || block.enTextDraft || '...'}</div>
      )}
    </Card>
  );
};
