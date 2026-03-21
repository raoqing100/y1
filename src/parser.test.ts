import { describe, expect, it } from "vitest";
import { JSDOM } from "jsdom";
import { parseConversationDocument } from "./parser";

function docOf(html: string, title = "Test | ChatGPT"): Document {
  const dom = new JSDOM(html);
  dom.window.document.title = title;
  return dom.window.document;
}

describe("parseConversationDocument", () => {
  it("parses messages from data-message-author-role blocks", () => {
    const doc = docOf(`
      <main>
        <div data-message-author-role="user"><div data-message-content>How are you?</div></div>
        <div data-message-author-role="assistant"><div data-message-content>Great.</div></div>
      </main>
    `);
    const parsed = parseConversationDocument(doc, "https://chatgpt.com/c/abc", "2026-01-01T00:00:00.000Z");

    expect(parsed.title).toBe("Test");
    expect(parsed.messages).toEqual([
      { role: "user", content: "How are you?" },
      { role: "assistant", content: "Great." }
    ]);
  });

  it("falls back to role text when explicit role attr is missing", () => {
    const doc = docOf(`
      <main>
        <article><h6>You</h6><div class="markdown">A prompt</div></article>
        <article><h6>ChatGPT</h6><div class="markdown">A response</div></article>
      </main>
    `);

    const parsed = parseConversationDocument(doc, "https://chatgpt.com/c/xyz");
    expect(parsed.messages[0]?.role).toBe("user");
    expect(parsed.messages[1]?.role).toBe("assistant");
  });

  it("throws when no messages are found", () => {
    const doc = docOf("<main><p>empty</p></main>");
    expect(() => parseConversationDocument(doc, "https://chatgpt.com/c/none")).toThrow(
      "No conversation messages found on this page."
    );
  });
});
