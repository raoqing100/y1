# Privacy Tab / Data Disclosure Template

Use this as a fill-in template when completing the Chrome Web Store privacy section.

## High-level answers (recommended for current architecture)

- Does the extension collect or transmit user data?  
  Suggested: `No` (data stays local)

- Is data sold to third parties?  
  Suggested: `No`

- Is data used for purposes unrelated to the extension's single purpose?  
  Suggested: `No`

- Is data used for creditworthiness or lending purposes?  
  Suggested: `No`

## Data categories

Given current implementation (local-only):

- Personally identifiable information: `Not collected`
- Health information: `Not collected`
- Financial/payment information: `Not collected`
- Authentication information: `Not collected`
- Personal communications: `Not collected`
- Location: `Not collected`
- Web history: `Not collected`
- User activity: `Not collected`
- Website content (conversation text): `Processed locally only, not transmitted`

## Optional text for explanatory fields

The extension processes conversation text locally in the browser solely to provide user-requested save/search/export features. No conversation content is sent to any remote server.

## Important

Before submission, verify these answers still match your latest code.  
If you add telemetry, sync, analytics, or remote APIs later, update disclosures immediately.
