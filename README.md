# ChatSaver

Local-first browser extension to save currently visible ChatGPT, Gemini, Claude, Doubao, and DeepSeek conversations.

## Dev setup

```bash
npm install
npm run build
```

Load extension in Chrome:

1. Open `chrome://extensions`
2. Enable Developer Mode
3. Click Load unpacked
4. Select the `dist` folder

## MVP scope

- Save current conversation manually (ChatGPT / Gemini / Claude / Doubao / DeepSeek)
- Preview before save (edit title, add tags)
- Store locally in IndexedDB
- List and search saved conversations
- Filter by tags and date range
- Filter by platform, tags, and date range
- Export one conversation as Markdown or JSON
- Batch export filtered conversations as one Markdown file
- Import JSON with schema migration support (legacy formats included)
- Parser regression tests (Vitest)

## Test

```bash
npm run test
```

Parser regression tests use HTML fixtures in `src/test-fixtures/`.


