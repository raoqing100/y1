export type MessageRole = "user" | "assistant" | "system" | "unknown";

export interface ChatMessage {
  role: MessageRole;
  content: string;
}

export interface ParsedConversation {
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
  searchableText: string;
}
