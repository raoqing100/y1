import type { StoredConversation } from "./shared/types";

const DB_NAME = "chatarchive";
const DB_VERSION = 2;
const STORE_CONVERSATIONS = "conversations";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      let store: IDBObjectStore;
      if (!db.objectStoreNames.contains(STORE_CONVERSATIONS)) {
        store = db.createObjectStore(STORE_CONVERSATIONS, { keyPath: "id" });
      } else {
        store = request.transaction!.objectStore(STORE_CONVERSATIONS);
      }

      if (!store.indexNames.contains("updatedAt")) {
        store.createIndex("updatedAt", "updatedAt", { unique: false });
      }
      if (!store.indexNames.contains("contentHash")) {
        store.createIndex("contentHash", "contentHash", { unique: false });
      }
      if (!store.indexNames.contains("platformContentHash")) {
        store.createIndex("platformContentHash", "platformContentHash", { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Failed to open IndexedDB"));
  });
}

function promisifyRequest<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed"));
  });
}

function hydrateConversation(raw: StoredConversation): StoredConversation {
  const tags = Array.isArray(raw.tags) ? raw.tags : [];
  const searchableText = raw.searchableText ?? "";
  const platform = raw.platform ?? (
    raw.sourceUrl.includes("gemini.google.com")
      ? "gemini"
      : raw.sourceUrl.includes("claude.ai")
        ? "claude"
        : raw.sourceUrl.includes("doubao.com")
          ? "doubao"
          : raw.sourceUrl.includes("deepseek.com")
            ? "deepseek"
            : "chatgpt"
  );
  const platformContentHash = raw.platformContentHash ?? `${platform}:${raw.contentHash}`;
  return { ...raw, platform, tags, searchableText, platformContentHash };
}

export async function saveConversation(conversation: StoredConversation): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(STORE_CONVERSATIONS, "readwrite");
  const store = tx.objectStore(STORE_CONVERSATIONS);

  await promisifyRequest(store.put(conversation));
  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("Failed to save conversation"));
    tx.onabort = () => reject(tx.error ?? new Error("Save transaction aborted"));
  });

  db.close();
}

export async function findByContentHash(platform: string, contentHash: string): Promise<StoredConversation | null> {
  const platformContentHash = `${platform}:${contentHash}`;
  const db = await openDb();
  const tx = db.transaction(STORE_CONVERSATIONS, "readonly");
  const store = tx.objectStore(STORE_CONVERSATIONS);
  const index = store.index("platformContentHash");
  const result = await promisifyRequest(index.get(platformContentHash));
  db.close();
  if (!result) {
    return null;
  }
  return hydrateConversation(result as StoredConversation);
}

export async function listConversations(): Promise<StoredConversation[]> {
  const db = await openDb();
  const tx = db.transaction(STORE_CONVERSATIONS, "readonly");
  const store = tx.objectStore(STORE_CONVERSATIONS);
  const result = await promisifyRequest(store.getAll());
  db.close();

  return (result as StoredConversation[])
    .map((item) => hydrateConversation(item))
    .slice()
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getConversation(id: string): Promise<StoredConversation | null> {
  const db = await openDb();
  const tx = db.transaction(STORE_CONVERSATIONS, "readonly");
  const store = tx.objectStore(STORE_CONVERSATIONS);
  const result = await promisifyRequest(store.get(id));
  db.close();
  if (!result) {
    return null;
  }
  return hydrateConversation(result as StoredConversation);
}

export async function searchConversations(query: string): Promise<StoredConversation[]> {
  const all = await listConversations();
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return all;
  }
  return all.filter((item) => item.searchableText.includes(normalized));
}

function inDateRange(item: StoredConversation, fromIso?: string, toIso?: string): boolean {
  const time = Date.parse(item.updatedAt);
  if (Number.isNaN(time)) {
    return false;
  }

  if (fromIso) {
    const from = Date.parse(fromIso);
    if (!Number.isNaN(from) && time < from) {
      return false;
    }
  }

  if (toIso) {
    const to = Date.parse(toIso);
    if (!Number.isNaN(to) && time > to) {
      return false;
    }
  }

  return true;
}

export async function queryConversations(
  query: string,
  fromIso?: string,
  toIso?: string,
  tags: string[] = [],
  platform?: string
): Promise<StoredConversation[]> {
  const all = await listConversations();
  const normalized = query.trim().toLowerCase();
  const normalizedTags = tags.map((tag) => tag.trim().toLowerCase()).filter(Boolean);
  const normalizedPlatform = platform?.trim().toLowerCase();

  return all.filter((item) => {
    const matchText = normalized ? item.searchableText.includes(normalized) : true;
    const itemTags = (item.tags ?? []).map((tag) => tag.toLowerCase());
    const matchTags = normalizedTags.length === 0 || normalizedTags.every((tag) => itemTags.includes(tag));
    const matchPlatform = !normalizedPlatform || normalizedPlatform === "all" || item.platform === normalizedPlatform;
    return matchText && matchTags && matchPlatform && inDateRange(item, fromIso, toIso);
  });
}


