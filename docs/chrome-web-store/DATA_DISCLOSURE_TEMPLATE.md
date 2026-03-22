# Privacy Tab / Data Disclosure Template

Use this as a fill-in template when completing the Chrome Web Store privacy section.

## High-level answers (recommended for current architecture)

- Does the extension collect or transmit user data?  
  Suggested: `Yes, collected/processed locally only; not transmitted to developer servers`

- Is data sold to third parties?  
  Suggested: `No`

- Is data used for purposes unrelated to the extension's single purpose?  
  Suggested: `No`

- Is data used for creditworthiness or lending purposes?  
  Suggested: `No`

## Data categories

Given current implementation (local-only storage + no remote transmission):

- Personally identifiable information: `Not collected`
- Health information: `Not collected`
- Financial/payment information: `Not collected`
- Authentication information: `Not collected`
- Personal communications: `Not collected as a category`
- Location: `Not collected`
- Web history: `Not collected`
- User activity: `Not collected`
- Website content (conversation text): `Collected/processed locally and stored in browser IndexedDB; not transmitted`

## Optional text for explanatory fields

The extension processes and stores conversation text locally in the browser solely to provide user-requested save/search/export/import features. Supported pages include ChatGPT, Gemini, Claude, Doubao, and DeepSeek. No conversation content is sent to any remote server. External navigation occurs only when a user clicks the promo ticker link in popup.

## Important

Before submission, verify these answers still match your latest code.  
If you add telemetry, sync, analytics, or remote APIs later, update disclosures immediately.
