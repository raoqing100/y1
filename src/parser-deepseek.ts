import type { ChatMessage, ParsedConversation } from "./shared/types";
import { extractMessageContent } from "./shared/message-html";

function getTitle(doc: Document): string {
  const title = doc.title?.replace(/\s*\|\s*DeepSeek\s*$/i, "").trim();
  return title || "Untitled DeepSeek Conversation";
}

function roleFromNode(node: Element): ChatMessage["role"] {
  const testId = node.getAttribute("data-testid")?.toLowerCase() ?? "";
  const className = node.getAttribute("class")?.toLowerCase() ?? "";
  const aria = node.getAttribute("aria-label")?.toLowerCase() ?? "";
  const text = node.querySelector("h5, h6")?.textContent?.toLowerCase() ?? "";
  const hint = `${testId} ${className} ${aria} ${text}`;
  if (hint.includes("user") || hint.includes("human") || hint.includes("you")) return "user";
  if (hint.includes("assistant") || hint.includes("deepseek") || hint.includes("ai")) return "assistant";
  return "unknown";
}

export function parseDeepseekConversation(
  doc: Document,
  sourceUrl: string,
  nowIso = new Date().toISOString()
): ParsedConversation {
  const selectorCandidates = [
    "main [data-testid*='message']",
    "main [class*='message']",
    "main article"
  ];

  let nodes: Element[] = [];
  for (const selector of selectorCandidates) {
    const found = Array.from(doc.querySelectorAll(selector));
    if (found.length >= 2) {
      nodes = found;
      break;
    }
  }

  const messages: ChatMessage[] = nodes
    .map((node) => ({
      role: roleFromNode(node),
      ...extractMessageContent(node, ["[class*='markdown']", "[class*='message-content']", "[class*='content']", "[data-testid*='content']"])
    }))
    .filter((item) => item.content.length > 0 && item.role !== "unknown");

  if (messages.length === 0) {
    throw new Error("No DeepSeek conversation messages found on this page.");
  }

  return {
    platform: "deepseek",
    title: getTitle(doc),
    sourceUrl,
    createdAt: nowIso,
    messages
  };
}
