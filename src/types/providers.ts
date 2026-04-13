import type { GlossaryEntry, WritingBlock, WritingDocument } from './models';

export interface TranslateBlockInput {
  block: WritingBlock;
  glossary: GlossaryEntry[];
  tone: string;
}

export interface TranslateBlockOutput {
  draft: string;
  glossaryApplied: string[];
}

export interface PolishDocumentInput {
  document: WritingDocument;
}

export interface PolishDocumentOutput {
  blockFinalMap: Record<string, string>;
}

export interface ExplainBlockInput {
  sourceZh: string;
  draftEn: string;
}

export interface ExplainBlockOutput {
  sourceZh: string;
  draftEn: string;
  whyThisTranslation: string;
  moreNatural: string;
  moreFormal: string;
  commonMistakes: string;
}

export interface TranslationProvider {
  id: 'mock' | 'openai' | 'deepl';
  translateBlock(input: TranslateBlockInput): Promise<TranslateBlockOutput>;
  polishDocument(input: PolishDocumentInput): Promise<PolishDocumentOutput>;
}

export interface ExplanationProvider {
  id: 'mock' | 'openai';
  explainBlock(input: ExplainBlockInput): Promise<ExplainBlockOutput>;
}
