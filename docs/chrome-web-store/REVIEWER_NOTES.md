# Reviewer Notes Template

Use this content in the "Notes for reviewer" field in Chrome Web Store console.

---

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
- `host_permissions` are limited to supported chat domains so content script can run only on those pages:
  - `chatgpt.com` / `chat.openai.com`
  - `gemini.google.com`
  - `claude.ai`
  - `doubao.com`
  - `deepseek.com` / `chat.deepseek.com`

Data handling:

- No remote backend is used.
- No user conversation content is transmitted to external servers by the extension.
- Conversation content is stored locally in browser IndexedDB after explicit user action.
- No cookie/session/token collection.

Compliance:

- No auto-login, no history crawling, no bypassing platform restrictions.

Project affiliation:

- Independent project; not affiliated with OpenAI, Google, Anthropic, ByteDance, or DeepSeek.

---


