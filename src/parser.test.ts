import { describe, expect, it } from "vitest";
import { JSDOM } from "jsdom";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseConversationDocument } from "./parser";

function docOf(html: string, title = "Test | ChatGPT"): Document {
  const dom = new JSDOM(html);
  dom.window.document.title = title;
  return dom.window.document;
}

function fixture(name: string): string {
  return readFileSync(join(__dirname, "test-fixtures", name), "utf-8");
}

describe("parseConversationDocument", () => {
  it("parses messages from data-message-author-role blocks", () => {
    const doc = docOf(fixture("chatgpt-basic.html"));
    const parsed = parseConversationDocument(doc, "https://chatgpt.com/c/abc", "2026-01-01T00:00:00.000Z");

    expect(parsed.platform).toBe("chatgpt");
    expect(parsed.title).toBe("Test");
    expect(parsed.messages).toEqual([
      expect.objectContaining({ role: "user", content: "How should I plan my week?" }),
      expect.objectContaining({ role: "assistant", content: "Start with top 3 priorities and time blocks." })
    ]);
    expect(parsed.messages[0]?.contentHtml).toBeTruthy();
  });

  it("falls back to role text when explicit role attr is missing", () => {
    const doc = docOf(`
      <main>
        <article><h6>You</h6><div class="markdown">A prompt</div></article>
        <article><h6>ChatGPT</h6><div class="markdown">A response</div></article>
      </main>
    `);

    const parsed = parseConversationDocument(doc, "https://chatgpt.com/c/xyz");
    expect(parsed.platform).toBe("chatgpt");
    expect(parsed.messages[0]?.role).toBe("user");
    expect(parsed.messages[1]?.role).toBe("assistant");
  });

  it("throws when no messages are found", () => {
    const doc = docOf("<main><p>empty</p></main>");
    expect(() => parseConversationDocument(doc, "https://chatgpt.com/c/none")).toThrow(
      "No conversation messages found on this page."
    );
  });

  it("parses Gemini conversation blocks", () => {
    const doc = docOf(fixture("gemini-ordered.html"), "New chat | Gemini");

    const parsed = parseConversationDocument(doc, "https://gemini.google.com/app/abc");
    expect(parsed.platform).toBe("gemini");
    expect(parsed.messages.length).toBe(4);
    expect(parsed.messages[0]?.role).toBe("user");
    expect(parsed.messages[1]?.role).toBe("assistant");
  });

  it("keeps Gemini message order based on DOM sequence", () => {
    const doc = docOf(
      `
      <main>
        <model-response><div class="markdown">Assistant first in DOM</div></model-response>
        <user-query><div class="query-text">User second in DOM</div></user-query>
      </main>
    `,
      "Order test | Gemini"
    );

    const parsed = parseConversationDocument(doc, "https://gemini.google.com/app/order");
    expect(parsed.platform).toBe("gemini");
    expect(parsed.messages.map((m) => m.role)).toEqual(["assistant", "user"]);
  });

  it("parses Claude conversation blocks", () => {
    const doc = docOf(fixture("claude-nested.html"), "Project planning | Claude");

    const parsed = parseConversationDocument(doc, "https://claude.ai/chat/xyz");
    expect(parsed.platform).toBe("claude");
    expect(parsed.messages.length).toBe(2);
    expect(parsed.messages[0]?.role).toBe("user");
    expect(parsed.messages[1]?.role).toBe("assistant");
  });

  it("ignores nested Claude message wrappers and keeps top-level turns", () => {
    const doc = docOf(fixture("claude-nested.html"), "Nested test | Claude");

    const parsed = parseConversationDocument(doc, "https://claude.ai/chat/nested");
    expect(parsed.platform).toBe("claude");
    expect(parsed.messages.length).toBe(2);
    expect(parsed.messages[0]?.role).toBe("user");
    expect(parsed.messages[1]?.role).toBe("assistant");
  });

  it("throws on unsupported site", () => {
    const doc = docOf("<main><p>hello</p></main>", "Any Page");
    expect(() => parseConversationDocument(doc, "https://example.com")).toThrow(
      "Unsupported website. Open ChatGPT, Gemini, Claude, Doubao, or DeepSeek conversation."
    );
  });

  it("parses Doubao conversation blocks", () => {
    const doc = docOf(fixture("doubao-basic.html"), "新对话 | 豆包");
    const parsed = parseConversationDocument(doc, "https://www.doubao.com/chat/123");
    expect(parsed.platform).toBe("doubao");
    expect(parsed.messages.length).toBe(2);
    expect(parsed.messages[0]?.role).toBe("user");
    expect(parsed.messages[1]?.role).toBe("assistant");
  });

  it("parses DeepSeek conversation blocks", () => {
    const doc = docOf(fixture("deepseek-basic.html"), "Chat | DeepSeek");
    const parsed = parseConversationDocument(doc, "https://chat.deepseek.com/a/chat/sid");
    expect(parsed.platform).toBe("deepseek");
    expect(parsed.messages.length).toBe(2);
    expect(parsed.messages[0]?.role).toBe("user");
    expect(parsed.messages[1]?.role).toBe("assistant");
  });
});
