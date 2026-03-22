# Chrome Web Store Form Fields (EN) - Ready to Paste

Use this document to fill the Chrome Web Store dashboard fields directly.

## 1) Store Listing

### Name
ChatSaver

### Summary (short description)
Save current AI chat conversations locally with one click. Search, filter, and export as Markdown/JSON/PDF.

### Description (full)
ChatSaver is a local-first browser extension that helps you save currently visible conversations from supported AI chat websites and manage them on your device.

Supported platforms:
- ChatGPT
- Gemini
- Claude
- Doubao
- DeepSeek

Core features:
- One-click manual save for current conversation
- Pre-save preview with editable title and tags
- Local storage via IndexedDB
- Keyword search + platform/tag/date filters
- Export a single conversation as Markdown, JSON, or PDF
- Batch export filtered conversations into Markdown or PDF
- JSON import (under Advanced Tools) with schema migration support

Privacy and safety:
- Reads only content visible on supported AI chat pages you open
- No automatic history crawling
- No direct interaction with platform APIs
- No collection of passwords, cookies, or session tokens
- Data stays on your device by default

Important disclaimer:
ChatSaver is an independent open-source project and is not affiliated with or endorsed by OpenAI, Google, Anthropic, ByteDance, or DeepSeek.

### Category
Productivity

### Language
English (and add Chinese listing if needed)

## 2) Privacy Practices Tab

Use these answers only if code behavior remains local-only (no telemetry/no backend upload).

### Data collection/transmission
- Collected: `Yes` (locally in browser)
- Shared/transmitted to developer or third parties: `No`
- Sold: `No`
- Used for unrelated purposes: `No`
- Used for credit/lending: `No`

### Data types
- Website content: `Collected/processed locally` (conversation text from supported pages)
- Personal communications: `No`
- Authentication information: `No`
- Financial/payment info: `No`
- Location: `No`
- Web history: `No` (beyond user-triggered visible page parsing for extension purpose)
- User activity analytics: `No`

### Free-text explanation
The extension processes and stores conversation content locally in browser IndexedDB for user-requested save/search/export/import features. No conversation content is transmitted to developer servers. External navigation occurs only when the user clicks the promo ticker link in popup.

## 3) Permissions Justification

- `tabs`: identify the active tab and message the content script only after user action.
- `host_permissions`: limited to supported AI chat domains where parsing is needed.

## 4) Reviewer Notes (paste)

This extension (`ChatSaver`) is a local-first productivity tool.

Single purpose:
- Let users manually save currently visible AI chat conversations to local browser storage (IndexedDB), then search/filter/export them.

How it works:
- User opens a supported AI chat web page (ChatGPT, Gemini, Claude, Doubao, or DeepSeek).
- User clicks extension popup and manually starts save.
- Content script reads currently visible conversation DOM.
- Parsed data is stored in IndexedDB locally.
- User can search/filter and export in popup UI (Markdown / JSON / PDF print flow).
- JSON import exists under "Advanced Tools" for user-initiated local restore/migration.
- Popup includes a clickable promo ticker that opens `https://yjxai.cn` only when user clicks it.

Permissions justification:
- `tabs`: needed to identify active tab and send extraction message to that tab.
- `host_permissions` are limited to supported chat domains so content script can run only on those pages.

Data handling:
- No remote backend is used.
- No user conversation content is transmitted to external servers by the extension.
- Conversation content is stored locally in browser IndexedDB after explicit user action.
- No cookie/session/token collection.

Compliance:
- No auto-login, no history crawling, no bypassing platform restrictions.

Project affiliation:
- Independent project; not affiliated with OpenAI, Google, Anthropic, ByteDance, or DeepSeek.

## 5) Required URLs (replace with your final URLs)

- Privacy policy URL: `https://<your-domain>/privacy-policy.html`
- Support URL: `https://<your-domain>/support.html`

## 6) Final pre-submit checks

- Build from clean code and upload ZIP from `dist/` only.
- Ensure screenshots match current UI (including PDF export and Advanced Tools).
- Verify privacy/support URLs are publicly accessible in incognito.
- Remove any placeholder text before submit.
