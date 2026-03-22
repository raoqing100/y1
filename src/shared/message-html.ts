import type { ChatMessage } from "./types";

const DISALLOWED_SELECTOR = [
  "script",
  "style",
  "noscript",
  "iframe",
  "object",
  "embed",
  "link",
  "meta",
  "button",
  "form",
  "input",
  "textarea",
  "select"
].join(",");

function pickContainer(node: Element, selectors: string[]): Element {
  for (const selector of selectors) {
    const found = node.querySelector(selector);
    if (found) return found;
  }
  return node;
}

function sanitizeHrefLike(value: string): string {
  const normalized = value.trim().toLowerCase();
  if (normalized.startsWith("javascript:")) {
    return "";
  }
  return value;
}

export function sanitizeMessageHtml(container: Element): string {
  const clone = container.cloneNode(true) as Element;
  clone.querySelectorAll(DISALLOWED_SELECTOR).forEach((node) => node.remove());

  const nodes = [clone, ...Array.from(clone.querySelectorAll("*"))];
  for (const node of nodes) {
    for (const attr of Array.from(node.attributes)) {
      const name = attr.name.toLowerCase();
      if (name.startsWith("on") || name === "srcdoc") {
        node.removeAttribute(attr.name);
        continue;
      }
      if (name === "href" || name === "src") {
        const safe = sanitizeHrefLike(attr.value);
        if (!safe) {
          node.removeAttribute(attr.name);
        } else if (safe !== attr.value) {
          node.setAttribute(attr.name, safe);
        }
      }
    }
  }

  return clone.innerHTML.trim();
}

export function extractMessageContent(node: Element, selectors: string[]): Pick<ChatMessage, "content" | "contentHtml"> {
  const container = pickContainer(node, selectors);
  const content = (container.textContent ?? "").trim();
  const contentHtml = sanitizeMessageHtml(container);
  return {
    content,
    contentHtml: contentHtml || undefined
  };
}
