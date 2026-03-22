import { buildSearchableText, computeContentHash } from "./hash";
import type { AIPlatform, ConversationExportBundle, StoredConversation } from "./types";

function inferPlatformFromSourceUrl(sourceUrl: string): AIPlatform {
  if (sourceUrl.includes("gemini.google.com")) return "gemini";
  if (sourceUrl.includes("claude.ai")) return "claude";
  if (sourceUrl.includes("doubao.com")) return "doubao";
  if (sourceUrl.includes("deepseek.com")) return "deepseek";
  return "chatgpt";
}

function normalizeMessages(raw: unknown): StoredConversation["messages"] {
  if (!Array.isArray(raw)) return [];
  const result: StoredConversation["messages"] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const roleRaw = String((item as { role?: string }).role ?? "unknown");
    const content = String((item as { content?: string }).content ?? "").trim();
    const contentHtmlRaw = (item as { contentHtml?: unknown }).contentHtml;
    const contentHtml = typeof contentHtmlRaw === "string" ? contentHtmlRaw.trim() : "";
    if (!content) continue;
    const role = roleRaw === "user" || roleRaw === "assistant" || roleRaw === "system" ? roleRaw : "unknown";
    result.push({ role, content, contentHtml: contentHtml || undefined });
  }
  return result;
}

export function extractImportRows(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object") {
    const maybeBundle = payload as Partial<ConversationExportBundle> & { conversations?: unknown[] };
    if (Array.isArray(maybeBundle.conversations)) {
      return maybeBundle.conversations;
    }
    return [payload];
  }
  return [];
}

export function normalizeImportedConversation(raw: unknown, nowIso = new Date().toISOString()): StoredConversation | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Partial<StoredConversation>;
  const title = String(obj.title ?? "").trim();
  const sourceUrl = String(obj.sourceUrl ?? "").trim();
  const createdAt = String(obj.createdAt ?? nowIso);
  const updatedAt = String(obj.updatedAt ?? createdAt ?? nowIso);
  const tags = Array.isArray(obj.tags) ? obj.tags.map((tag) => String(tag).trim()).filter(Boolean) : [];
  const messages = normalizeMessages(obj.messages);
  if (!title || !sourceUrl || messages.length === 0) return null;

  const platform = (obj.platform as AIPlatform | undefined) ?? inferPlatformFromSourceUrl(sourceUrl);
  const rawHashInput = JSON.stringify({
    platform,
    title,
    sourceUrl,
    createdAt,
    messages: messages.map((message) => ({ role: message.role, content: message.content }))
  });
  const contentHash = obj.contentHash ?? computeContentHash(rawHashInput);
  const platformContentHash = `${platform}:${contentHash}`;
  const searchableText = obj.searchableText ?? buildSearchableText(title, messages, tags);

  return {
    id: String(obj.id ?? crypto.randomUUID()),
    platform,
    title,
    sourceUrl,
    createdAt,
    updatedAt,
    tags,
    messages,
    contentHash,
    platformContentHash,
    searchableText
  };
}

export function createExportBundle(conversations: StoredConversation[]): ConversationExportBundle {
  return {
    schemaVersion: 2,
    app: "ChatSaver",
    exportedAt: new Date().toISOString(),
    conversations
  };
}

