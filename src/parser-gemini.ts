import type { ChatMessage, ParsedConversation } from "./shared/types";
import { extractMessageContent } from "./shared/message-html";

function getTitle(doc: Document): string {
  const title = doc.title?.replace(/\s*\|\s*Gemini\s*$/i, "").trim();
  return title || "Untitled Gemini Conversation";
}

function roleFromGeminiNode(node: Element): ChatMessage["role"] {
  const tag = node.tagName.toLowerCase();
  const testId = node.getAttribute("data-test-id")?.toLowerCase() ?? "";
  const className = node.getAttribute("class")?.toLowerCase() ?? "";
  const hint = `${tag} ${testId} ${className}`;
  if (hint.includes("user-query") || hint.includes("query-user")) return "user";
  if (hint.includes("model-response") || hint.includes("response")) return "assistant";
  return "unknown";
}

function collectMessageNodes(doc: Document): Element[] {
  const selectorCandidates = [
    "main user-query, main model-response",
    "main [data-test-id='user-query'], main [data-test-id='model-response']",
    "main .query-user, main .model-response-text"
  ];

  for (const selector of selectorCandidates) {
    const nodes = Array.from(doc.querySelectorAll(selector));
    if (nodes.length >= 2) {
      return nodes;
    }
  }
  return [];
}

export function parseGeminiConversation(
  doc: Document,
  sourceUrl: string,
  nowIso = new Date().toISOString()
): ParsedConversation {
  const nodes = collectMessageNodes(doc);
  const messages: ChatMessage[] = nodes
    .map((node) => ({
      role: roleFromGeminiNode(node),
      ...extractMessageContent(node, [".markdown", "[class*='markdown']", "[class*='response']", "[class*='query-text']"])
    }))
    .filter((item) => item.content.length > 0 && item.role !== "unknown");

  if (messages.length === 0) {
    throw new Error("No Gemini conversation messages found on this page.");
  }

  return {
    platform: "gemini",
    title: getTitle(doc),
    sourceUrl,
    createdAt: nowIso,
    messages
  };
}
