export type MessageRole = "user" | "assistant" | "system" | "unknown";
export type AIPlatform = "chatgpt" | "gemini" | "claude" | "doubao" | "deepseek";

export interface ChatMessage {
  role: MessageRole;
  content: string;
  contentHtml?: string;
}

export interface ParsedConversation {
  platform: AIPlatform;
  title: string;
  sourceUrl: string;
  createdAt: string;
  messages: ChatMessage[];
}

export interface StoredConversation extends ParsedConversation {
  id: string;
  updatedAt: string;
  tags: string[];
  contentHash: string;
  platformContentHash: string;
  searchableText: string;
}

export interface ConversationExportBundle {
  schemaVersion: number;
  app: "ChatSaver";
  exportedAt: string;
  conversations: StoredConversation[];
}

