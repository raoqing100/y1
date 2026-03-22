import type { ChatMessage, ParsedConversation } from "./shared/types";
import { extractMessageContent } from "./shared/message-html";

function getTitle(doc: Document): string {
  const title = doc.title?.replace(/\s*\|\s*Claude\s*$/i, "").trim();
  return title || "Untitled Claude Conversation";
}

function roleFromNode(node: Element): ChatMessage["role"] {
  const roleAttr = node.getAttribute("data-testid")?.toLowerCase() ?? "";
  const author = node.getAttribute("data-author")?.toLowerCase() ?? "";
  const role = node.getAttribute("role")?.toLowerCase() ?? "";
  const label = node.getAttribute("aria-label")?.toLowerCase() ?? "";
  const text = node.querySelector("h5, h6")?.textContent?.toLowerCase() ?? "";
  const hint = `${roleAttr} ${author} ${role} ${label} ${text}`;
  if (hint.includes("human") || hint.includes("user") || hint.includes("you")) return "user";
  if (hint.includes("assistant") || hint.includes("claude")) return "assistant";
  return "unknown";
}

function isNestedMessage(nodes: Element[], node: Element): boolean {
  return nodes.some((candidate) => candidate !== node && candidate.contains(node));
}

export function parseClaudeConversation(
  doc: Document,
  sourceUrl: string,
  nowIso = new Date().toISOString()
): ParsedConversation {
  const selectorCandidates = [
    "main [data-author], main [data-testid*='message']",
    "main [aria-label*='message' i]",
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

  const topLevelNodes = nodes.filter((node) => !isNestedMessage(nodes, node));

  const messages: ChatMessage[] = topLevelNodes
    .map((node) => ({
      role: roleFromNode(node),
      ...extractMessageContent(node, [".font-claude-message", "[class*='prose']", "[class*='markdown']", "[data-is-streaming]"])
    }))
    .filter((item) => item.content.length > 0 && item.role !== "unknown");

  if (messages.length === 0) {
    throw new Error("No Claude conversation messages found on this page.");
  }

  return {
    platform: "claude",
    title: getTitle(doc),
    sourceUrl,
    createdAt: nowIso,
    messages
  };
}
