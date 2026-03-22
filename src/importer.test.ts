import { describe, expect, it } from "vitest";
import { extractImportRows, normalizeImportedConversation } from "./shared/importer";

describe("importer helpers", () => {
  it("extracts rows from bundle format", () => {
    const rows = extractImportRows({
      schemaVersion: 2,
      app: "ChatSaver",
      exportedAt: "2026-01-01T00:00:00.000Z",
      conversations: [{ id: "1" }, { id: "2" }]
    });
    expect(rows.length).toBe(2);
  });

  it("normalizes legacy conversation missing platform/tags", () => {
    const normalized = normalizeImportedConversation({
      title: "Legacy",
      sourceUrl: "https://gemini.google.com/app/abc",
      createdAt: "2026-01-01T00:00:00.000Z",
      messages: [{ role: "user", content: "Hi" }, { role: "assistant", content: "Hello" }]
    });
    expect(normalized).not.toBeNull();
    expect(normalized?.platform).toBe("gemini");
    expect(normalized?.tags).toEqual([]);
    expect(normalized?.platformContentHash.startsWith("gemini:")).toBe(true);
  });
});


