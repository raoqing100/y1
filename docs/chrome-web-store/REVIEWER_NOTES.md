# Reviewer Notes Template

Use this content in the "Notes for reviewer" field in Chrome Web Store console.

---

This extension (`ChatArchive`) is a local-first productivity tool.

Single purpose:

- Let users manually save the currently visible ChatGPT conversation to local browser storage.

How it works:

- User opens ChatGPT web page.
- User clicks extension popup and manually starts save.
- Content script reads currently visible conversation DOM.
- Parsed data is stored in IndexedDB locally.
- User can search/filter and export conversations in the popup UI.

Permissions justification:

- `tabs`: needed to identify active tab and send extraction message to that tab.
- `storage`: reserved for extension state compatibility; conversation data is stored in IndexedDB.
- `host_permissions` for `https://chatgpt.com/*` and `https://chat.openai.com/*`: required so content script can run only on ChatGPT pages.

Data handling:

- No remote backend is used.
- No user conversation content is transmitted to external servers.
- No cookie/session/token collection.

Compliance:

- No auto-login, no history crawling, no bypassing platform restrictions.

Project affiliation:

- Independent project; not affiliated with OpenAI.

---

