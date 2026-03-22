import { parseChatgptConversation } from "./parser-chatgpt";
import { parseClaudeConversation } from "./parser-claude";
import { parseDeepseekConversation } from "./parser-deepseek";
import { parseDoubaoConversation } from "./parser-doubao";
import { parseGeminiConversation } from "./parser-gemini";
import type { ParsedConversation } from "./shared/types";

export function inferPlatformFromUrl(sourceUrl: string): ParsedConversation["platform"] | "unknown" {
  try {
    const host = new URL(sourceUrl).host;
    if (host.includes("chatgpt.com") || host.includes("chat.openai.com")) return "chatgpt";
    if (host.includes("gemini.google.com")) return "gemini";
    if (host.includes("claude.ai")) return "claude";
    if (host.includes("doubao.com")) return "doubao";
    if (host.includes("deepseek.com")) return "deepseek";
    return "unknown";
  } catch {
    return "unknown";
  }
}

export function parseConversationDocument(doc: Document, sourceUrl: string, nowIso = new Date().toISOString()): ParsedConversation {
  const platform = inferPlatformFromUrl(sourceUrl);

  switch (platform) {
    case "chatgpt":
      return parseChatgptConversation(doc, sourceUrl, nowIso);
    case "gemini":
      return parseGeminiConversation(doc, sourceUrl, nowIso);
    case "claude":
      return parseClaudeConversation(doc, sourceUrl, nowIso);
    case "doubao":
      return parseDoubaoConversation(doc, sourceUrl, nowIso);
    case "deepseek":
      return parseDeepseekConversation(doc, sourceUrl, nowIso);
    default:
      throw new Error("Unsupported website. Open ChatGPT, Gemini, Claude, Doubao, or DeepSeek conversation.");
  }
}
