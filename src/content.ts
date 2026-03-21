import { parseConversationDocument } from "./parser";
import type { ParsedConversation } from "./shared/types";

type ExtractResponse =
  | { ok: true; conversation: ParsedConversation }
  | { ok: false; error: string };

function cleanupLegacyPromoBadge(): void {
  document.getElementById("__chatgpt_vault_promo_badge")?.remove();
  document.getElementById("__chatgpt_vault_promo_style")?.remove();
}

function parseConversation(): ParsedConversation {
  return parseConversationDocument(document, window.location.href);
}

cleanupLegacyPromoBadge();

chrome.runtime.onMessage.addListener((message, _sender, sendResponse: (response: ExtractResponse) => void) => {
  if (message?.type === "EXTRACT_CONVERSATION") {
    try {
      const conversation = parseConversation();
      sendResponse({ ok: true, conversation });
    } catch (error) {
      const text = error instanceof Error ? error.message : "Unexpected extraction error";
      sendResponse({ ok: false, error: text });
    }
    return;
  }
});
