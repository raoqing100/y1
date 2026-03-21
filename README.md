# ChatArchive

Local-first browser extension to save the currently visible ChatGPT conversation.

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

- Save current conversation manually
- Preview before save (edit title, add tags)
- Store locally in IndexedDB
- List and search saved conversations
- Filter by tags and date range
- Export one conversation as Markdown or JSON
- Batch export filtered conversations as one Markdown file
- Parser regression tests (Vitest)

## Test

```bash
npm run test
```

