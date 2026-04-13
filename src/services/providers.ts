import type {
  ExplainBlockInput,
  ExplainBlockOutput,
  ExplanationProvider,
  PolishDocumentInput,
  PolishDocumentOutput,
  TranslateBlockInput,
  TranslateBlockOutput,
  TranslationProvider,
} from '../types/providers';

const withDelay = async <T>(value: T, ms = 250): Promise<T> => {
  await new Promise((resolve) => setTimeout(resolve, ms));
  return value;
};

export class MockTranslationProvider implements TranslationProvider {
  id = 'mock' as const;

  async translateBlock(input: TranslateBlockInput): Promise<TranslateBlockOutput> {
    const hit = input.glossary.filter((g) => input.block.zhText.includes(g.sourceZh));
    const draft = `[${input.tone}] ${input.block.zhText.replace(/，/g, ', ').replace(/。/g, '.')}`;
    return withDelay({ draft, glossaryApplied: hit.map((g) => g.id) });
  }

  async polishDocument(input: PolishDocumentInput): Promise<PolishDocumentOutput> {
    const map: Record<string, string> = {};
    input.document.blocks.forEach((block) => {
      map[block.id] = `${block.enTextDraft || block.zhText} (polished)`;
    });
    return withDelay({ blockFinalMap: map }, 500);
  }
}

export class MockExplanationProvider implements ExplanationProvider {
  id = 'mock' as const;

  async explainBlock(input: ExplainBlockInput): Promise<ExplainBlockOutput> {
    return withDelay({
      sourceZh: input.sourceZh,
      draftEn: input.draftEn,
      whyThisTranslation: 'This draft keeps sentence order close to Chinese for easier learning.',
      moreNatural: `${input.draftEn} (more natural)`,
      moreFormal: `${input.draftEn} (more formal)`,
      commonMistakes: 'Avoid literal word-by-word translation for idioms.',
    });
  }
}

export class OpenAITranslationProvider extends MockTranslationProvider {
  id = 'openai' as const;
}

export class OpenAIExplanationProvider extends MockExplanationProvider {
  id = 'openai' as const;
}

export class DeepLTranslationProvider extends MockTranslationProvider {
  id = 'deepl' as const;
}

export const translationProviderRegistry: Record<TranslationProvider['id'], TranslationProvider> = {
  mock: new MockTranslationProvider(),
  openai: new OpenAITranslationProvider(),
  deepl: new DeepLTranslationProvider(),
};

export const explanationProviderRegistry: Record<ExplanationProvider['id'], ExplanationProvider> = {
  mock: new MockExplanationProvider(),
  openai: new OpenAIExplanationProvider(),
};
