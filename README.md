# NearLine (macOS-first bilingual writing editor)

NearLine 是「中文主寫作 + 英文同步學習 + 最後正式輸出」的二行式編輯器 MVP。

## Tech stack
- Tauri + React + TypeScript + Vite
- Zustand state
- Tailwind CSS + lightweight shadcn-style primitives
- Markdown local-first storage
- Translation/Explanation provider abstraction (mock/openai/deepl)
- Apple Notes sync via osascript AppleScript

## Why Apple Notes is not primary DB
Apple Notes 只作同步與歸檔，不做主資料來源，因為：
1. 版本控制和可攜性較差。
2. 難做穩定 block-level parsing。
3. 本專案需要本機 markdown 可讀、可還原、可匯出。

## Why AppleScript first
第一版使用 `osascript` 是最穩定且不需額外權限 SDK 的方案。未來可改：
- macOS Shortcuts automation
- Native Notes API wrapper (if Apple opens safe API)

## Install
```bash
npm install
```

## Run
```bash
npm run tauri:dev
```

Web-only:
```bash
npm run dev
```

## Build
```bash
npm run tauri:build
```

## Provider settings
Settings page 可切換：
- translation provider: mock/openai/deepl
- explanation provider: mock/openai
- debounce, tone, API keys

目前 OpenAI/DeepL 類別先保留同 interface，MVP 預設 mock。

## Notes permission / caveats
第一次呼叫 Notes 時 macOS 可能要求 Automation 權限。若被拒絕：
- 到 System Settings > Privacy & Security > Automation 開啟 NearLine 對 Notes 權限。

## Markdown bilingual block format
```md
---
title: 文件標題
createdAt: 2026-04-13T10:00:00Z
updatedAt: 2026-04-13T11:00:00Z
sourceLanguage: zh-Hant
targetLanguage: en
---

<!-- block:id=blk_001 type=paragraph -->
中文內容

> EN-DRAFT:
> English draft.

> EN-FINAL:
> English final.

<!-- /block -->
```
Parser / serializer 位於 `src/parsers/markdownBilingual.ts`。

## Project structure
- `src/types`: models and provider interfaces
- `src/stores`: zustand stores
- `src/services`: provider registry + storage
- `src/parsers`: markdown parser/serializer/export
- `src/components`: toolbar/editor/ui primitives
- `src/pages`: editor/settings/glossary pages
- `src-tauri`: Rust commands (Notes + PDF)

## Development progress notes
- Phase 0 ✅ project init + routing + Zustand + lint/format baseline.
- Phase 1 ✅ data models + local persistence + markdown parser/serializer + new/open/save/autosave foundation.
- Phase 2 ✅ block editor, two-line rendering, view mode.
- Phase 3 ✅ debounce + punctuation trigger + composition-safe translate pipeline (mock).
- Phase 4 ✅ hover explanation + cache.
- Phase 5 ✅ glossary CRUD + provider injection.
- Phase 6 ✅ full polish + md export + basic pdf export.
- Phase 7 ✅ tauri osascript notes sync + error propagation.
- Phase 8 ✅ provider abstractions + settings integration.

## Known limitations
1. OpenAI/DeepL providers are interface-compatible stubs in MVP.
2. PDF export uses simple text rendering and strips HTML tags.
3. Notes append uses first title match.
4. Markdown parser currently assumes canonical block marker format.
