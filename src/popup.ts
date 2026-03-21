import type { ParsedConversation, StoredConversation } from "./shared/types";
import { SAVE_SUCCESS_AD_LINES } from "./shared/promo";

const saveBtn = document.getElementById("saveBtn") as HTMLButtonElement;
const statusEl = document.getElementById("status") as HTMLDivElement;
const statusAdLineEl = document.getElementById("statusAdLine") as HTMLDivElement;
const searchInput = document.getElementById("searchInput") as HTMLInputElement;
const tagFilterInput = document.getElementById("tagFilterInput") as HTMLInputElement;
const fromDateInput = document.getElementById("fromDateInput") as HTMLInputElement;
const toDateInput = document.getElementById("toDateInput") as HTMLInputElement;
const clearFilterBtn = document.getElementById("clearFilterBtn") as HTMLButtonElement;
const exportFilteredMdBtn = document.getElementById("exportFilteredMdBtn") as HTMLButtonElement;
const listEl = document.getElementById("conversationList") as HTMLUListElement;
const detailEl = document.getElementById("detail") as HTMLDivElement;
const previewPanel = document.getElementById("previewPanel") as HTMLDivElement;
const previewTitleInput = document.getElementById("previewTitleInput") as HTMLInputElement;
const previewTagsInput = document.getElementById("previewTagsInput") as HTMLInputElement;
const previewMeta = document.getElementById("previewMeta") as HTMLParagraphElement;
const confirmSaveBtn = document.getElementById("confirmSaveBtn") as HTMLButtonElement;
const cancelPreviewBtn = document.getElementById("cancelPreviewBtn") as HTMLButtonElement;

let pendingPreview: ParsedConversation | null = null;
let currentRows: StoredConversation[] = [];

function setStatus(text: string, isError = false): void {
  statusEl.textContent = text;
  statusEl.className = isError ? "status error" : "status";
}

function setStatusAdLine(text: string): void {
  statusAdLineEl.textContent = text;
  statusAdLineEl.classList.remove("hidden");
}

function clearStatusAdLine(): void {
  statusAdLineEl.textContent = "";
  statusAdLineEl.classList.add("hidden");
}

function pickRandomAdLine(): string {
  const index = Math.floor(Math.random() * SAVE_SUCCESS_AD_LINES.length);
  return SAVE_SUCCESS_AD_LINES[index] ?? SAVE_SUCCESS_AD_LINES[0];
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString();
}

function normalizeTagList(input: string): string[] {
  const raw = input
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .map((tag) => tag.slice(0, 30));
  return Array.from(new Set(raw));
}

function toMarkdown(item: StoredConversation): string {
  const lines: string[] = [];
  lines.push(`# ${item.title}`);
  lines.push("");
  lines.push(`- Saved At: ${formatDate(item.updatedAt)}`);
  lines.push(`- Source: ${item.sourceUrl}`);
  if (item.tags.length > 0) {
    lines.push(`- Tags: ${item.tags.join(", ")}`);
  }
  lines.push("");

  for (const message of item.messages) {
    lines.push(`## ${message.role.toUpperCase()}`);
    lines.push("");
    lines.push(message.content);
    lines.push("");
  }

  return lines.join("\n");
}

function toBatchMarkdown(items: StoredConversation[]): string {
  const lines: string[] = [];
  lines.push("# ChatArchive Export");
  lines.push("");
  lines.push(`- Exported At: ${new Date().toLocaleString()}`);
  lines.push(`- Conversations: ${items.length}`);
  lines.push("");

  items.forEach((item, index) => {
    lines.push("---");
    lines.push("");
    lines.push(`## ${index + 1}. ${item.title}`);
    lines.push("");
    lines.push(toMarkdown(item));
    lines.push("");
  });

  return lines.join("\n");
}

function download(name: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function fileSafeName(title: string): string {
  return title.replace(/[^a-z0-9-_]+/gi, "_").slice(0, 50) || "conversation";
}

function downloadMarkdown(item: StoredConversation): void {
  download(`${fileSafeName(item.title)}.md`, toMarkdown(item), "text/markdown");
}

function downloadJson(item: StoredConversation): void {
  download(`${fileSafeName(item.title)}.json`, JSON.stringify(item, null, 2), "application/json");
}

function downloadBatchMarkdown(items: StoredConversation[]): void {
  const now = new Date().toISOString().replace(/[:.]/g, "-");
  download(`chatarchive_export_${now}.md`, toBatchMarkdown(items), "text/markdown");
}

function getFilterRange(): { fromIso?: string; toIso?: string } {
  const fromDate = fromDateInput.value.trim();
  const toDate = toDateInput.value.trim();

  const fromIso = fromDate ? `${fromDate}T00:00:00.000` : undefined;
  const toIso = toDate ? `${toDate}T23:59:59.999` : undefined;
  return { fromIso, toIso };
}

function setPreviewVisible(visible: boolean): void {
  previewPanel.classList.toggle("hidden", !visible);
}

function resetPreview(): void {
  pendingPreview = null;
  previewTitleInput.value = "";
  previewTagsInput.value = "";
  previewMeta.textContent = "";
  setPreviewVisible(false);
}

async function loadDetail(id: string): Promise<void> {
  const response = (await chrome.runtime.sendMessage({ type: "GET_CONVERSATION", id })) as
    | { ok: true; row: StoredConversation | null }
    | { ok: false; error: string };

  if (!response.ok || !response.row) {
    setStatus(response.ok ? "Conversation not found" : response.error, true);
    return;
  }

  const row = response.row;
  detailEl.innerHTML = "";

  const title = document.createElement("h2");
  title.textContent = row.title;
  detailEl.appendChild(title);

  const meta = document.createElement("p");
  const tags = row.tags.length ? ` | Tags: ${row.tags.join(", ")}` : "";
  meta.textContent = `Saved ${formatDate(row.updatedAt)} | ${row.messages.length} messages${tags}`;
  detailEl.appendChild(meta);

  const exportBtn = document.createElement("button");
  exportBtn.textContent = "Export Markdown";
  exportBtn.addEventListener("click", () => downloadMarkdown(row));
  detailEl.appendChild(exportBtn);

  const exportJsonBtn = document.createElement("button");
  exportJsonBtn.textContent = "Export JSON";
  exportJsonBtn.className = "secondary";
  exportJsonBtn.style.marginLeft = "8px";
  exportJsonBtn.addEventListener("click", () => downloadJson(row));
  detailEl.appendChild(exportJsonBtn);

  for (const message of row.messages) {
    const card = document.createElement("article");
    card.className = "message";

    const role = document.createElement("h3");
    role.textContent = message.role;
    card.appendChild(role);

    const content = document.createElement("pre");
    content.textContent = message.content;
    card.appendChild(content);

    detailEl.appendChild(card);
  }
}

function renderList(rows: StoredConversation[]): void {
  listEl.innerHTML = "";

  for (const row of rows) {
    const li = document.createElement("li");
    const tagText = row.tags.length ? row.tags.join(", ") : "no tags";

    const btn = document.createElement("button");
    btn.className = "list-item";
    btn.innerHTML = `<strong>${row.title}</strong><span>${formatDate(row.updatedAt)}</span><em>Tags: ${tagText}</em>`;
    btn.addEventListener("click", () => void loadDetail(row.id));

    li.appendChild(btn);
    listEl.appendChild(li);
  }
}

async function refreshList(query = ""): Promise<void> {
  const { fromIso, toIso } = getFilterRange();
  const tags = normalizeTagList(tagFilterInput.value);
  const hasFilter = Boolean(fromIso || toIso || tags.length > 0);
  const type = query.trim() || hasFilter ? "SEARCH_CONVERSATIONS" : "LIST_CONVERSATIONS";
  const response = (await chrome.runtime.sendMessage({ type, query, fromIso, toIso, tags })) as
    | { ok: true; rows: StoredConversation[] }
    | { ok: false; error: string };

  if (!response.ok) {
    setStatus(response.error, true);
    return;
  }

  currentRows = response.rows;
  renderList(response.rows);
}

saveBtn.addEventListener("click", async () => {
  saveBtn.disabled = true;
  setStatus("Extracting conversation for preview...");

  const response = (await chrome.runtime.sendMessage({ type: "PREVIEW_CURRENT_CONVERSATION" })) as
    | { ok: true; preview: ParsedConversation; duplicate: boolean }
    | { ok: false; error: string };

  if (!response.ok) {
    setStatus(response.error, true);
    clearStatusAdLine();
    saveBtn.disabled = false;
    return;
  }

  pendingPreview = response.preview;
  previewTitleInput.value = response.preview.title;
  previewTagsInput.value = "";
  previewMeta.textContent = `${response.preview.messages.length} messages detected${response.duplicate ? " (already saved before)." : "."}`;
  setPreviewVisible(true);
  setStatus("Review title/tags, then confirm save.");
  clearStatusAdLine();
  saveBtn.disabled = false;
});

confirmSaveBtn.addEventListener("click", async () => {
  if (!pendingPreview) {
    setStatus("No pending preview to save.", true);
    return;
  }

  confirmSaveBtn.disabled = true;
  setStatus("Saving conversation...");

  const title = previewTitleInput.value.trim() || pendingPreview.title;
  const tags = normalizeTagList(previewTagsInput.value);
  const response = (await chrome.runtime.sendMessage({
    type: "SAVE_CONVERSATION_FROM_PREVIEW",
    parsed: pendingPreview,
    title,
    tags
  })) as
    | { ok: true; duplicate: boolean; updated: boolean; count: number }
    | { ok: false; error: string };

  if (!response.ok) {
    setStatus(response.error, true);
    clearStatusAdLine();
    confirmSaveBtn.disabled = false;
    return;
  }

  if (response.duplicate && response.updated) {
    setStatus(`Updated existing conversation (${response.count} messages).`);
  } else {
    setStatus(`Saved new conversation (${response.count} messages).`);
  }
  setStatusAdLine(pickRandomAdLine());

  confirmSaveBtn.disabled = false;
  resetPreview();
  await refreshList(searchInput.value);
});

cancelPreviewBtn.addEventListener("click", () => {
  resetPreview();
  setStatus("Save cancelled.");
  clearStatusAdLine();
});

searchInput.addEventListener("input", () => {
  void refreshList(searchInput.value);
});

tagFilterInput.addEventListener("input", () => {
  void refreshList(searchInput.value);
});

fromDateInput.addEventListener("change", () => {
  void refreshList(searchInput.value);
});

toDateInput.addEventListener("change", () => {
  void refreshList(searchInput.value);
});

clearFilterBtn.addEventListener("click", () => {
  tagFilterInput.value = "";
  fromDateInput.value = "";
  toDateInput.value = "";
  void refreshList(searchInput.value);
});

exportFilteredMdBtn.addEventListener("click", () => {
  if (currentRows.length === 0) {
    setStatus("No conversations to export under current filters.", true);
    return;
  }
  downloadBatchMarkdown(currentRows);
  setStatus(`Exported ${currentRows.length} conversations to Markdown.`);
});

resetPreview();
void refreshList();

