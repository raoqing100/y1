# Publish Checklist (Chrome Web Store)

## 1. Package readiness

- [ ] Extension builds successfully: `npm run build`
- [ ] `dist/manifest.json` uses Manifest V3
- [ ] Version number updated in `public/manifest.json`
- [ ] No debug/test code in production bundle
- [ ] ZIP package prepared from `dist/` only

## 2. Policy readiness

- [ ] Privacy policy is publicly accessible via HTTPS URL
- [ ] Support page is publicly accessible via HTTPS URL
- [ ] Store description matches actual behavior
- [ ] No misleading claims (for example: "official OpenAI product")
- [ ] Clear disclaimer: independent project, not affiliated with OpenAI

## 3. Permission review

- [ ] `host_permissions` restricted to ChatGPT domains only
- [ ] No `<all_urls>` permission
- [ ] Only minimum required permissions are used
- [ ] Reviewer notes explain each permission

## 4. Store listing assets

- [ ] App icon (128x128)
- [ ] At least 1 screenshot (recommended: 3-5)
- [ ] Optional promo images prepared
- [ ] Category and language selected

## 5. Chrome Web Store console

- [ ] Pay one-time developer fee
- [ ] Upload extension ZIP
- [ ] Fill listing title, short description, full description
- [ ] Fill privacy tab/data disclosure
- [ ] Add privacy policy URL
- [ ] Add support URL
- [ ] Submit for review

## 6. Post-submit

- [ ] Track review status daily
- [ ] If rejected, map each rejection point to concrete code/doc fix
- [ ] Resubmit with updated reviewer notes
