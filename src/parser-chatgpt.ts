import type { ChatMessage, ParsedConversation } from "./shared/types";
import { extractMessageContent } from "./shared/message-html";

function getTitleFromDocument(doc: Document): string {
  const title = doc.title?.replace(/\s*\|\s*ChatGPT\s*$/i, "").trim();
  return title || "Untitled Conversation";
}

function roleFromElement(element: Element): ChatMessage["role"] {
  const explicit = element.getAttribute("data-message-author-role");
  if (explicit === "user" || explicit === "assistant" || explicit === "system") {
    return explicit;
  }

  const roleText =
    element.querySelector("h5, h6")?.textContent?.toLowerCase() ??
    element.getAttribute("aria-label")?.toLowerCase() ??
    "";

  if (roleText.includes("you") || roleText.includes("user")) return "user";
  if (roleText.includes("chatgpt") || roleText.includes("assistant")) return "assistant";
  return "unknown";
}

function findMessageElements(doc: Document): Element[] {
  const selectorCandidates = [
    "main [data-message-author-role]",
    "article[data-testid^='conversation-turn-']",
    "main article"
  ];

  for (const selector of selectorCandidates) {
    const found = Array.from(doc.querySelectorAll(selector));
    if (found.length >= 2) {
      return found;
    }
  }
  return [];
}

export function parseChatgptConversation(
  doc: Document,
  sourceUrl: string,
  nowIso = new Date().toISOString()
): ParsedConversation {
  const messageElements = findMessageElements(doc);
  if (messageElements.length === 0) {
    throw new Error("No conversation messages found on this page.");
  }

  const messages: ChatMessage[] = messageElements
    .map((element) => {
      const { content, contentHtml } = extractMessageContent(element, [
        "[data-message-content]",
        ".markdown",
        "[class*='prose']"
      ]);
      if (!content) return null;
      return { role: roleFromElement(element), content, contentHtml } as ChatMessage;
    })
    .filter((item): item is ChatMessage => item !== null);

  if (messages.length === 0) {
    throw new Error("Unable to extract readable messages from current page.");
  }

  return {
    platform: "chatgpt",
    title: getTitleFromDocument(doc),
    sourceUrl,
    createdAt: nowIso,
    messages
  };
}
