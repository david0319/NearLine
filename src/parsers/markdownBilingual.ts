import type { WritingBlock, WritingDocument } from '../types/models';
import { createId } from '../lib/id';

const FRONTMATTER_REGEX = /^---\n([\s\S]*?)\n---\n?/;
const BLOCK_REGEX = /<!-- block:id=(.*?) type=(.*?) -->\n([\s\S]*?)\n<!-- \/block -->/g;

const readQuotedSection = (name: string, content: string): string => {
  const marker = `> ${name}:`;
  const index = content.indexOf(marker);
  if (index === -1) return '';
  const after = content.slice(index + marker.length).trimStart();
  const lines = after
    .split('\n')
    .filter((line) => line.startsWith('> '))
    .map((line) => line.slice(2));
  return lines.join('\n').trim();
};

export const parseBilingualMarkdown = (raw: string): WritingDocument => {
  const now = new Date().toISOString();
  const frontmatterMatch = raw.match(FRONTMATTER_REGEX);
  const frontmatter: Record<string, string> = {};

  if (frontmatterMatch) {
    frontmatterMatch[1].split('\n').forEach((line) => {
      const [key, ...rest] = line.split(':');
      if (key && rest.length > 0) frontmatter[key.trim()] = rest.join(':').trim();
    });
  }

  const body = raw.replace(FRONTMATTER_REGEX, '').trim();
  const blocks: WritingBlock[] = [];
  let match;
  let order = 0;

  while ((match = BLOCK_REGEX.exec(body)) !== null) {
    const [, id, type, content] = match;
    const zhText = content
      .split('\n\n> EN-DRAFT:')[0]
      .trim();

    blocks.push({
      id: id || createId('blk'),
      order,
      type: (type as WritingBlock['type']) || 'paragraph',
      zhText,
      enTextDraft: readQuotedSection('EN-DRAFT', content),
      enTextFinal: readQuotedSection('EN-FINAL', content),
      glossaryApplied: [],
      updatedAt: now,
    });
    order += 1;
  }

  return {
    id: createId('doc'),
    title: frontmatter.title || 'Untitled',
    createdAt: frontmatter.createdAt || now,
    updatedAt: frontmatter.updatedAt || now,
    sourceLanguage: (frontmatter.sourceLanguage as WritingDocument['sourceLanguage']) || 'zh-Hant',
    targetLanguage: 'en',
    blocks: blocks.length ? blocks : [{
      id: createId('blk'),
      order: 0,
      type: 'paragraph',
      zhText: body,
      enTextDraft: '',
      enTextFinal: '',
      glossaryApplied: [],
      updatedAt: now,
    }],
  };
};

const toQuotedLines = (text: string): string =>
  text
    .split('\n')
    .map((line) => `> ${line}`)
    .join('\n');

export const serializeBilingualMarkdown = (doc: WritingDocument): string => {
  const frontmatter = [
    '---',
    `title: ${doc.title}`,
    `createdAt: ${doc.createdAt}`,
    `updatedAt: ${doc.updatedAt}`,
    `sourceLanguage: ${doc.sourceLanguage}`,
    `targetLanguage: ${doc.targetLanguage}`,
    '---',
  ].join('\n');

  const blocks = doc.blocks
    .map((block) => [
      `<!-- block:id=${block.id} type=${block.type} -->`,
      block.zhText || '',
      '',
      '> EN-DRAFT:',
      toQuotedLines(block.enTextDraft || ''),
      '',
      '> EN-FINAL:',
      toQuotedLines(block.enTextFinal || ''),
      '',
      '<!-- /block -->',
    ].join('\n'))
    .join('\n\n');

  return `${frontmatter}\n\n${blocks}\n`;
};

export const exportMarkdown = (doc: WritingDocument, mode: 'bilingual' | 'zh' | 'en'): string => {
  if (mode === 'bilingual') return serializeBilingualMarkdown(doc);
  return [
    `# ${doc.title}`,
    ...doc.blocks.map((b) => (mode === 'zh' ? b.zhText : (b.enTextFinal || b.enTextDraft))).filter(Boolean),
  ].join('\n\n');
};
