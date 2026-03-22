# Submission Audit (2026-03-22)

This audit aligns current project behavior with Chrome Web Store submission materials.

## A. Runtime behavior verified from code

- Manifest V3 extension with popup + background service worker.
- Supported sites:
  - ChatGPT (`chatgpt.com`, `chat.openai.com`)
  - Gemini (`gemini.google.com`)
  - Claude (`claude.ai`)
  - Doubao (`doubao.com`, `www.doubao.com`)
  - DeepSeek (`deepseek.com`, `www.deepseek.com`, `chat.deepseek.com`)
- Local storage only (IndexedDB); no remote API upload logic in extension code.
- Export flows:
  - Single: Markdown / JSON / PDF (print page flow)
  - Batch filtered: Markdown / PDF
- Import flow:
  - JSON import with schema normalization (under Advanced Tools in popup)
- External navigation:
  - Popup promo ticker link opens `https://yjxai.cn` only on user click.

## B. Materials updated in this audit

- `PUBLISH_CHECKLIST.md`
  - Fixed permissions checklist (multi-platform domains, not ChatGPT-only).
  - Added checks for non-placeholder support/privacy URLs.
  - Added privacy-tab wording consistency check.
- `REVIEWER_NOTES.md`
  - Added PDF export flow, Advanced Tools import, and user-click external link disclosure.
- `STORE_LISTING_EN.md` / `STORE_LISTING_CN.md`
  - Updated feature list to include PDF export and Advanced Tools import placement.
- `DATA_DISCLOSURE_TEMPLATE.md`
  - Changed wording to "local collection/processing, not transmitted" for website content.
- `ASSETS_SPEC.md`
  - Added recommended screenshots for PDF export and Advanced Tools.
- `HOSTING_GUIDE.md`
  - Added explicit "no placeholders" and date consistency checks.
- `docs/support/support.html`
  - Removed placeholder contact strings; switched to official website support route.
- `docs/legal/privacy-policy.html`
  - Updated date and disclosed user-click website navigation.

## C. Final pre-submit checks (manual)

- Confirm hosted URLs are live and public over HTTPS:
  - privacy policy URL
  - support URL
- Verify store listing language and screenshots match current UI.
- Ensure version bump in `public/manifest.json` before each submission.
- Re-generate ZIP from `dist/` only after final build.
