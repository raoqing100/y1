import { findByContentHash, getConversation, listConversations, queryConversations, saveConversation } from "./db";
import { buildSearchableText, computeContentHash } from "./shared/hash";
import type { ParsedConversation, StoredConversation } from "./shared/types";

interface SaveResponse {
  ok: boolean;
  id?: string;
  duplicate?: boolean;
  updated?: boolean;
  count?: number;
  error?: string;
}

function normalizeTags(rawTags: unknown): string[] {
  if (!Array.isArray(rawTags)) {
    return [];
  }
  const normalized = rawTags
    .map((tag) => String(tag).trim())
    .filter(Boolean)
    .map((tag) => tag.slice(0, 30));
  return Array.from(new Set(normalized));
}

async function getActiveChatTabId(): Promise<number> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) {
    throw new Error("No active browser tab found.");
  }
  if (!tab.url || (!tab.url.includes("chatgpt.com") && !tab.url.includes("chat.openai.com"))) {
    throw new Error("Open a ChatGPT conversation tab first.");
  }
  return tab.id;
}

async function extractConversationFromActiveTab(): Promise<ParsedConversation> {
  const tabId = await getActiveChatTabId();
  const response = (await chrome.tabs.sendMessage(tabId, { type: "EXTRACT_CONVERSATION" })) as
    | { ok: true; conversation: ParsedConversation }
    | { ok: false; error: string }
    | undefined;

  if (!response) {
    throw new Error("Content script did not respond. Refresh ChatGPT page and try again.");
  }
  if (!response.ok) {
    throw new Error(response.error);
  }
  return response.conversation;
}

function buildBaseConversation(parsed: ParsedConversation): Omit<StoredConversation, "id" | "updatedAt" | "tags" | "searchableText"> {
  const raw = JSON.stringify({
    title: parsed.title,
    sourceUrl: parsed.sourceUrl,
    createdAt: parsed.createdAt,
    messages: parsed.messages
  });

  return {
    title: parsed.title,
    sourceUrl: parsed.sourceUrl,
    createdAt: parsed.createdAt,
    messages: parsed.messages,
    contentHash: computeContentHash(raw)
  };
}

function toStoredConversation(parsed: ParsedConversation, title: string, tags: string[]): StoredConversation {
  const now = new Date().toISOString();
  const base = buildBaseConversation(parsed);
  return {
    id: crypto.randomUUID(),
    ...base,
    title: title.trim() || parsed.title,
    updatedAt: now,
    tags,
    searchableText: buildSearchableText(title.trim() || parsed.title, parsed.messages, tags)
  };
}

async function saveFromPreview(parsed: ParsedConversation, customTitle: string, customTags: string[]): Promise<SaveResponse> {
  const title = customTitle.trim() || parsed.title;
  const tags = normalizeTags(customTags);
  const draft = toStoredConversation(parsed, title, tags);
  const existing = await findByContentHash(draft.contentHash);

  if (existing) {
    const updated: StoredConversation = {
      ...existing,
      title,
      tags,
      updatedAt: new Date().toISOString(),
      searchableText: buildSearchableText(title, existing.messages, tags)
    };
    await saveConversation(updated);
    return { ok: true, id: updated.id, duplicate: true, updated: true, count: updated.messages.length };
  }

  await saveConversation(draft);
  return { ok: true, id: draft.id, duplicate: false, updated: false, count: draft.messages.length };
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  void (async () => {
    switch (message?.type) {
      case "PREVIEW_CURRENT_CONVERSATION": {
        try {
          const parsed = await extractConversationFromActiveTab();
          const base = buildBaseConversation(parsed);
          const existing = await findByContentHash(base.contentHash);
          sendResponse({
            ok: true,
            preview: parsed,
            duplicate: Boolean(existing),
            existingId: existing?.id ?? null
          });
        } catch (error) {
          sendResponse({ ok: false, error: error instanceof Error ? error.message : "Preview failed" });
        }
        return;
      }
      case "SAVE_CONVERSATION_FROM_PREVIEW": {
        try {
          const parsed = message.parsed as ParsedConversation;
          if (!parsed || !Array.isArray(parsed.messages)) {
            sendResponse({ ok: false, error: "Invalid preview payload." } satisfies SaveResponse);
            return;
          }
          const result = await saveFromPreview(parsed, String(message.title ?? ""), normalizeTags(message.tags));
          sendResponse(result);
        } catch (error) {
          sendResponse({ ok: false, error: error instanceof Error ? error.message : "Save failed" } satisfies SaveResponse);
        }
        return;
      }
      case "LIST_CONVERSATIONS": {
        const rows = await listConversations();
        sendResponse({ ok: true, rows });
        return;
      }
      case "GET_CONVERSATION": {
        const row = await getConversation(String(message.id ?? ""));
        sendResponse({ ok: true, row });
        return;
      }
      case "SEARCH_CONVERSATIONS": {
        const rows = await queryConversations(
          String(message.query ?? ""),
          message.fromIso ? String(message.fromIso) : undefined,
          message.toIso ? String(message.toIso) : undefined,
          normalizeTags(message.tags)
        );
        sendResponse({ ok: true, rows });
        return;
      }
      default:
        sendResponse({ ok: false, error: "Unknown message type" });
    }
  })();

  return true;
});
