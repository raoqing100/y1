import { findByContentHash, getConversation, listConversations, queryConversations, saveConversation } from "./db";
import { inferPlatformFromUrl } from "./parser";
import { buildSearchableText, computeContentHash } from "./shared/hash";
import { extractImportRows, normalizeImportedConversation } from "./shared/importer";
import type { ParsedConversation, StoredConversation } from "./shared/types";

interface SaveResponse {
  ok: boolean;
  id?: string;
  duplicate?: boolean;
  updated?: boolean;
  count?: number;
  error?: string;
}

interface PrintJobPayload {
  title: string;
  bodyHtml: string;
  styleVariant?: "notion" | "compact" | "source";
  ui: {
    actionTitle: string;
    actionHint: string;
    actionButton: string;
  };
}

const printJobs = new Map<string, PrintJobPayload>();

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
  if (!tab.url || inferPlatformFromUrl(tab.url) === "unknown") {
    throw new Error("Open a ChatGPT, Gemini, Claude, Doubao, or DeepSeek conversation tab first.");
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
    throw new Error("Page script did not respond. Refresh the AI chat tab and try again.");
  }
  if (!response.ok) {
    throw new Error(response.error);
  }
  return response.conversation;
}

function buildBaseConversation(parsed: ParsedConversation): Omit<StoredConversation, "id" | "updatedAt" | "tags" | "searchableText"> {
  const messageHashInput = parsed.messages.map((message) => ({ role: message.role, content: message.content }));
  const raw = JSON.stringify({
    platform: parsed.platform,
    title: parsed.title,
    sourceUrl: parsed.sourceUrl,
    createdAt: parsed.createdAt,
    messages: messageHashInput
  });

  const contentHash = computeContentHash(raw);
  return {
    platform: parsed.platform,
    title: parsed.title,
    sourceUrl: parsed.sourceUrl,
    createdAt: parsed.createdAt,
    messages: parsed.messages,
    contentHash,
    platformContentHash: `${parsed.platform}:${contentHash}`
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
  const existing = await findByContentHash(draft.platform, draft.contentHash);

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
          const existing = await findByContentHash(base.platform, base.contentHash);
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
          normalizeTags(message.tags),
          message.platform ? String(message.platform) : undefined
        );
        sendResponse({ ok: true, rows });
        return;
      }
      case "IMPORT_CONVERSATIONS_JSON": {
        try {
          const rows = extractImportRows(message.payload);
          let imported = 0;
          let updated = 0;
          let skipped = 0;

          for (const row of rows) {
            const normalized = normalizeImportedConversation(row);
            if (!normalized) {
              skipped += 1;
              continue;
            }
            const existing = await findByContentHash(normalized.platform, normalized.contentHash);
            if (existing) {
              await saveConversation({
                ...existing,
                title: normalized.title,
                tags: normalized.tags,
                updatedAt: new Date().toISOString(),
                searchableText: buildSearchableText(normalized.title, existing.messages, normalized.tags)
              });
              updated += 1;
            } else {
              await saveConversation(normalized);
              imported += 1;
            }
          }

          sendResponse({ ok: true, imported, updated, skipped, total: rows.length });
        } catch (error) {
          sendResponse({ ok: false, error: error instanceof Error ? error.message : "Import failed" });
        }
        return;
      }
      case "SET_PRINT_JOB": {
        const token = crypto.randomUUID();
        const payload = message.payload as PrintJobPayload | undefined;
        if (!payload || typeof payload.title !== "string" || typeof payload.bodyHtml !== "string") {
          sendResponse({ ok: false, error: "Invalid print payload" });
          return;
        }
        printJobs.set(token, payload);
        sendResponse({ ok: true, token });
        return;
      }
      case "GET_PRINT_JOB": {
        const token = String(message.token ?? "");
        const job = printJobs.get(token) ?? null;
        sendResponse({ ok: true, job });
        return;
      }
      case "DELETE_PRINT_JOB": {
        const token = String(message.token ?? "");
        printJobs.delete(token);
        sendResponse({ ok: true });
        return;
      }
      default:
        sendResponse({ ok: false, error: "Unknown message type" });
    }
  })();

  return true;
});
