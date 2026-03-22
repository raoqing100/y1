import type { ParsedConversation, StoredConversation } from "./shared/types";
import { createExportBundle } from "./shared/importer";
import { detectUiLocale, type UiLocale } from "./shared/i18n";
import { HERO_TICKER_LINES, SAVE_SUCCESS_AD_LINES } from "./shared/promo";

const locale: UiLocale = detectUiLocale();

const TEXT = {
  en: {
    appTitle: "ChatSaver",
    saveConversation: "Save Conversation",
    ready: "Ready.",
    previewHeading: "Confirm Save",
    labelTitle: "Title",
    labelTags: "Tags (comma-separated)",
    tagsPlaceholder: "work, prompt, idea",
    confirmSave: "Confirm Save",
    cancel: "Cancel",
    searchPlaceholder: "Search conversations",
    labelPlatform: "Platform",
    platformAll: "All",
    platformChatgpt: "ChatGPT",
    platformGemini: "Gemini",
    platformClaude: "Claude",
    platformDoubao: "Doubao",
    platformDeepseek: "DeepSeek",
    labelTagFilter: "Tags",
    tagFilterPlaceholder: "work, prompt",
    labelFrom: "From",
    labelTo: "To",
    labelPdfStyle: "PDF Style",
    advancedTools: "Advanced Tools",
    clear: "Clear",
    exportFilteredMd: "Export Filtered MD",
    exportFilteredPdf: "Export Filtered PDF",
    importJson: "Import JSON",
    detailEmpty: "Select a conversation to view details.",
    extractingPreview: "Extracting conversation for preview...",
    reviewBeforeSave: "Review title/tags, then confirm save.",
    noPendingPreview: "No pending preview to save.",
    savingConversation: "Saving conversation...",
    updatedExisting: "Updated existing conversation ({count} messages).",
    savedNew: "Saved new conversation ({count} messages).",
    saveCancelled: "Save cancelled.",
    noConversationsToExport: "No conversations to export under current filters.",
    exportedCount: "Exported {count} conversations to Markdown.",
    invalidJson: "Invalid JSON file.",
    importFinished: "Import finished: +{imported}, updated {updated}, skipped {skipped}.",
    conversationNotFound: "Conversation not found",
    mdSavedAt: "Saved At",
    mdPlatform: "Platform",
    mdSource: "Source",
    mdTags: "Tags",
    exportMarkdown: "Export Markdown",
    exportPdf: "Export PDF",
    exportJson: "Export JSON",
    previewMeta: "{count} messages detected.",
    previewMetaDuplicate: "{count} messages detected (already saved before).",
    listTagsPrefix: "Tags: ",
    listNoTags: "no tags",
    listSavedMeta: "{platform} | Saved {time} | {count} messages{tags}",
    hintGemini: "Tip: open one full Gemini chat thread and wait until messages finish rendering.",
    hintClaude: "Tip: open one full Claude chat thread and ensure the latest response is visible.",
    hintNoMessages: "Tip: make sure you're on an actual chat page, not the home/start screen.",
    hintUnsupported: "Tip: this extension currently supports ChatGPT, Gemini, Claude, Doubao, and DeepSeek.",
    hintDoubao: "Tip: open one complete Doubao conversation page and wait for full render.",
    hintDeepseek: "Tip: open one complete DeepSeek conversation page and keep latest messages visible.",
    importError: "Import failed.",
    platformSection: "Platform: {platform}",
    exportTitle: "ChatSaver Export",
    exportedAt: "Exported At",
    conversations: "Conversations",
    exportFooter: "Saved and organized by ChatSaver.",
    exportPdfOpened: "Print view opened and will auto-trigger print. Choose Save as PDF if prompted.",
    exportPdfBlocked: "Popup blocked. Please allow popups for this extension.",
    exportPdfEmpty: "No conversations to export to PDF.",
    pdfActionTitle: "Export to PDF",
    pdfActionHint: "If the print dialog didn't open automatically, click the button below.",
    pdfActionButton: "Save as PDF",
    pdfStyleNotion: "Notion Style",
    pdfStyleCompact: "Compact",
    pdfStyleSource: "Source-like"
  },
  zh: {
    appTitle: "ChatSaver",
    saveConversation: "保存当前对话",
    ready: "就绪。",
    previewHeading: "确认保存",
    labelTitle: "标题",
    labelTags: "标签（用逗号分隔）",
    tagsPlaceholder: "工作, 提示词, 灵感",
    confirmSave: "确认保存",
    cancel: "取消",
    searchPlaceholder: "搜索对话",
    labelPlatform: "平台",
    platformAll: "全部",
    platformChatgpt: "ChatGPT",
    platformGemini: "Gemini",
    platformClaude: "Claude",
    platformDoubao: "豆包",
    platformDeepseek: "DeepSeek",
    labelTagFilter: "标签",
    tagFilterPlaceholder: "工作, 提示词",
    labelFrom: "开始日期",
    labelTo: "结束日期",
    labelPdfStyle: "PDF 样式",
    advancedTools: "高级工具",
    clear: "清空",
    exportFilteredMd: "导出筛选结果 MD",
    exportFilteredPdf: "导出筛选结果 PDF",
    importJson: "导入 JSON",
    detailEmpty: "选择一条对话查看详情。",
    extractingPreview: "正在提取对话用于预览...",
    reviewBeforeSave: "请确认标题和标签后再保存。",
    noPendingPreview: "没有可保存的预览数据。",
    savingConversation: "正在保存对话...",
    updatedExisting: "已更新已有对话（{count} 条消息）。",
    savedNew: "已保存新对话（{count} 条消息）。",
    saveCancelled: "已取消保存。",
    noConversationsToExport: "当前筛选条件下没有可导出的对话。",
    exportedCount: "已导出 {count} 条对话为 Markdown。",
    invalidJson: "JSON 文件无效。",
    importFinished: "导入完成：新增 {imported}，更新 {updated}，跳过 {skipped}。",
    conversationNotFound: "未找到该对话",
    mdSavedAt: "保存时间",
    mdPlatform: "平台",
    mdSource: "来源",
    mdTags: "标签",
    exportMarkdown: "导出 Markdown",
    exportPdf: "导出 PDF",
    exportJson: "导出 JSON",
    previewMeta: "检测到 {count} 条消息。",
    previewMetaDuplicate: "检测到 {count} 条消息（此前已保存）。",
    listTagsPrefix: "标签：",
    listNoTags: "无标签",
    listSavedMeta: "{platform} | 保存于 {time} | {count} 条消息{tags}",
    hintGemini: "提示：请打开完整 Gemini 对话并等待消息渲染完成。",
    hintClaude: "提示：请打开完整 Claude 对话并确保最新回复可见。",
    hintNoMessages: "提示：请确认当前是具体对话页，而不是首页。",
    hintUnsupported: "提示：当前仅支持 ChatGPT、Gemini、Claude、豆包、DeepSeek。",
    hintDoubao: "提示：请打开完整豆包对话页并等待渲染完成。",
    hintDeepseek: "提示：请打开完整 DeepSeek 对话页并确保最新消息可见。",
    importError: "导入失败。",
    platformSection: "平台：{platform}",
    exportTitle: "ChatSaver 导出",
    exportedAt: "导出时间",
    conversations: "对话数",
    exportFooter: "由 ChatSaver 保存与整理。",
    exportPdfOpened: "已打开打印页面并尝试自动触发打印，如有提示请选择“另存为 PDF”。",
    exportPdfBlocked: "弹窗被拦截，请允许该扩展弹窗后重试。",
    exportPdfEmpty: "当前没有可导出的 PDF 对话。",
    pdfActionTitle: "导出为 PDF",
    pdfActionHint: "如果未自动弹出打印窗口，请点击下方按钮。",
    pdfActionButton: "保存为 PDF",
    pdfStyleNotion: "Notion 风格",
    pdfStyleCompact: "紧凑风格",
    pdfStyleSource: "原网页优先"
  }
} as const;

type TextKey = keyof typeof TEXT.en;
type PdfStyleVariant = "notion" | "compact" | "source";

function t(key: TextKey): string {
  return TEXT[locale][key];
}

function tpl(key: TextKey, vars: Record<string, string | number>): string {
  return t(key).replace(/\{(\w+)\}/g, (_m, name: string) => String(vars[name] ?? ""));
}

function platformLabel(platform: string): string {
  switch (platform) {
    case "chatgpt":
      return t("platformChatgpt");
    case "gemini":
      return t("platformGemini");
    case "claude":
      return t("platformClaude");
    case "doubao":
      return t("platformDoubao");
    case "deepseek":
      return t("platformDeepseek");
    default:
      return platform;
  }
}

const saveBtn = document.getElementById("saveBtn") as HTMLButtonElement;
const heroTickerLineEl = document.getElementById("heroTickerLine") as HTMLSpanElement;
const statusEl = document.getElementById("status") as HTMLDivElement;
const statusAdLineEl = document.getElementById("statusAdLine") as HTMLDivElement;
const searchInput = document.getElementById("searchInput") as HTMLInputElement;
const platformFilterSelect = document.getElementById("platformFilterSelect") as HTMLSelectElement;
const tagFilterInput = document.getElementById("tagFilterInput") as HTMLInputElement;
const fromDateInput = document.getElementById("fromDateInput") as HTMLInputElement;
const toDateInput = document.getElementById("toDateInput") as HTMLInputElement;
const clearFilterBtn = document.getElementById("clearFilterBtn") as HTMLButtonElement;
const exportFilteredMdBtn = document.getElementById("exportFilteredMdBtn") as HTMLButtonElement;
const exportFilteredPdfBtn = document.getElementById("exportFilteredPdfBtn") as HTMLButtonElement;
const pdfStyleSelect = document.getElementById("pdfStyleSelect") as HTMLSelectElement;
const importJsonBtn = document.getElementById("importJsonBtn") as HTMLButtonElement;
const importJsonInput = document.getElementById("importJsonInput") as HTMLInputElement;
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

function applyStaticI18n(): void {
  const setText = (id: string, value: string): void => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };

  setText("appTitle", t("appTitle"));
  saveBtn.textContent = t("saveConversation");
  setText("previewHeading", t("previewHeading"));
  setText("labelTitle", t("labelTitle"));
  setText("labelTags", t("labelTags"));
  setText("labelPlatform", t("labelPlatform"));
  setText("labelTagFilter", t("labelTagFilter"));
  setText("labelFrom", t("labelFrom"));
  setText("labelTo", t("labelTo"));
  setText("labelPdfStyle", t("labelPdfStyle"));
  setText("advancedToolsSummary", t("advancedTools"));
  setText("detailEmptyText", t("detailEmpty"));
  confirmSaveBtn.textContent = t("confirmSave");
  cancelPreviewBtn.textContent = t("cancel");
  clearFilterBtn.textContent = t("clear");
  exportFilteredMdBtn.textContent = t("exportFilteredMd");
  exportFilteredPdfBtn.textContent = t("exportFilteredPdf");
  importJsonBtn.textContent = t("importJson");

  searchInput.placeholder = t("searchPlaceholder");
  previewTagsInput.placeholder = t("tagsPlaceholder");
  tagFilterInput.placeholder = t("tagFilterPlaceholder");

  const setOpt = (id: string, value: string): void => {
    const el = document.getElementById(id) as HTMLOptionElement | null;
    if (el) el.textContent = value;
  };
  setOpt("optPlatformAll", t("platformAll"));
  setOpt("optPlatformChatgpt", t("platformChatgpt"));
  setOpt("optPlatformGemini", t("platformGemini"));
  setOpt("optPlatformClaude", t("platformClaude"));
  setOpt("optPlatformDoubao", t("platformDoubao"));
  setOpt("optPlatformDeepseek", t("platformDeepseek"));
  setOpt("optPdfStyleNotion", t("pdfStyleNotion"));
  setOpt("optPdfStyleCompact", t("pdfStyleCompact"));
  setOpt("optPdfStyleSource", t("pdfStyleSource"));
}

function setStatus(text: string, isError = false): void {
  statusEl.textContent = text;
  statusEl.className = isError ? "status error" : "status";
}

function withPlatformHint(errorText: string): string {
  const text = errorText.trim();
  if (text.includes("No Gemini conversation messages")) return `${text} ${t("hintGemini")}`;
  if (text.includes("No Claude conversation messages")) return `${text} ${t("hintClaude")}`;
  if (text.includes("No conversation messages found")) return `${text} ${t("hintNoMessages")}`;
  if (text.includes("Unsupported website")) return `${text} ${t("hintUnsupported")}`;
  if (text.includes("No Doubao conversation messages")) return `${text} ${t("hintDoubao")}`;
  if (text.includes("No DeepSeek conversation messages")) return `${text} ${t("hintDeepseek")}`;
  return text;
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
  const lines = SAVE_SUCCESS_AD_LINES[locale];
  const index = Math.floor(Math.random() * lines.length);
  return lines[index] ?? lines[0];
}

function startHeroTicker(): void {
  if (!heroTickerLineEl) return;
  const lines = HERO_TICKER_LINES[locale];

  let index = 0;
  heroTickerLineEl.textContent = lines[index];
  window.setInterval(() => {
    heroTickerLineEl.classList.add("slide");
    window.setTimeout(() => {
      index = (index + 1) % lines.length;
      heroTickerLineEl.textContent = lines[index];
      heroTickerLineEl.classList.remove("slide");
    }, 320);
  }, 2600);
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
  lines.push(`- ${t("mdSavedAt")}: ${formatDate(item.updatedAt)}`);
  lines.push(`- ${t("mdPlatform")}: ${platformLabel(item.platform)}`);
  lines.push(`- ${t("mdSource")}: ${item.sourceUrl}`);
  if (item.tags.length > 0) {
    lines.push(`- ${t("mdTags")}: ${item.tags.join(", ")}`);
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
  const byPlatform: Record<string, StoredConversation[]> = {
    chatgpt: [],
    gemini: [],
    claude: [],
    doubao: [],
    deepseek: []
  };
  for (const item of items) {
    (byPlatform[item.platform] ?? byPlatform.chatgpt).push(item);
  }

  const orderedPlatforms: Array<keyof typeof byPlatform> = ["chatgpt", "gemini", "claude", "doubao", "deepseek"];
  const lines: string[] = [];
  lines.push(`# ${t("exportTitle")}`);
  lines.push("");
  lines.push(`- ${t("exportedAt")}: ${new Date().toLocaleString()}`);
  lines.push(`- ${t("conversations")}: ${items.length}`);
  lines.push("");

  let globalIndex = 1;
  for (const platform of orderedPlatforms) {
    const rows = byPlatform[platform];
    if (!rows || rows.length === 0) continue;

    lines.push(`## ${tpl("platformSection", { platform: platformLabel(platform) })}`);
    lines.push("");
    for (const item of rows) {
      lines.push("---");
      lines.push("");
      lines.push(`### ${globalIndex}. ${item.title}`);
      lines.push("");
      lines.push(toMarkdown(item));
      lines.push("");
      globalIndex += 1;
    }
  }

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
  const content = `${toMarkdown(item)}\n---\n${t("exportFooter")}\n`;
  download(`${fileSafeName(item.title)}.md`, content, "text/markdown");
}

function downloadJson(item: StoredConversation): void {
  const bundle = createExportBundle([item]);
  download(`${fileSafeName(item.title)}.json`, JSON.stringify(bundle, null, 2), "application/json");
}

function downloadBatchMarkdown(items: StoredConversation[]): void {
  const now = new Date().toISOString().replace(/[:.]/g, "-");
  const content = `${toBatchMarkdown(items)}\n---\n${t("exportFooter")}\n`;
  download(`ChatSaver_export_${now}.md`, content, "text/markdown");
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&#39;");
}

function renderInline(text: string): string {
  let out = escapeHtml(text);
  out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  return out;
}

function renderRichText(input: string): string {
  const normalized = input.replace(/\r\n/g, "\n");
  const lines = normalized.split("\n");
  const blocks: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i] ?? "";
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (trimmed.startsWith("```")) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !(lines[i] ?? "").trim().startsWith("```")) {
        codeLines.push(lines[i] ?? "");
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push(`<pre>${escapeHtml(codeLines.join("\n"))}</pre>`);
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length + 1;
      blocks.push(`<h${level}>${renderInline(headingMatch[2])}</h${level}>`);
      i += 1;
      continue;
    }

    if (/^>\s+/.test(trimmed)) {
      const quoteLines: string[] = [];
      while (i < lines.length && /^>\s+/.test((lines[i] ?? "").trim())) {
        quoteLines.push((lines[i] ?? "").trim().replace(/^>\s+/, ""));
        i += 1;
      }
      blocks.push(`<blockquote>${renderInline(quoteLines.join(" "))}</blockquote>`);
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test((lines[i] ?? "").trim())) {
        items.push(`<li>${renderInline((lines[i] ?? "").trim().replace(/^[-*]\s+/, ""))}</li>`);
        i += 1;
      }
      blocks.push(`<ul>${items.join("")}</ul>`);
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test((lines[i] ?? "").trim())) {
        items.push(`<li>${renderInline((lines[i] ?? "").trim().replace(/^\d+\.\s+/, ""))}</li>`);
        i += 1;
      }
      blocks.push(`<ol>${items.join("")}</ol>`);
      continue;
    }

    if (trimmed.includes("|")) {
      const tableRows: string[] = [];
      let j = i;
      while (j < lines.length && (lines[j] ?? "").includes("|")) {
        tableRows.push(lines[j] ?? "");
        j += 1;
      }
      if (tableRows.length >= 2) {
        const rows = tableRows
          .filter((r, idx) => !(idx === 1 && /^\s*\|?[-:\s|]+\|?\s*$/.test(r)))
          .map((r, idx) => {
            const cells = r
              .split("|")
              .map((c) => c.trim())
              .filter((c, k, arr) => !(k === 0 && c === "") && !(k === arr.length - 1 && c === ""))
              .map((c) => idx === 0 ? `<th>${renderInline(c)}</th>` : `<td>${renderInline(c)}</td>`)
              .join("");
            return idx === 0 ? `<tr>${cells}</tr>` : `<tr>${cells}</tr>`;
          })
          .join("");
        blocks.push(`<table>${rows}</table>`);
        i = j;
        continue;
      }
    }

    const paragraphLines: string[] = [];
    while (i < lines.length) {
      const p = (lines[i] ?? "").trim();
      if (!p) break;
      if (/^#{1,3}\s+/.test(p) || /^>\s+/.test(p) || /^[-*]\s+/.test(p) || /^\d+\.\s+/.test(p) || p.startsWith("```")) break;
      paragraphLines.push(lines[i] ?? "");
      i += 1;
    }
    blocks.push(`<p>${renderInline(paragraphLines.join(" "))}</p>`);
  }

  return blocks.join("\n");
}

function renderConversationHtml(item: StoredConversation, index?: number): string {
  const headingPrefix = typeof index === "number" ? `${index}. ` : "";
  const tags = item.tags.length > 0 ? `<p class="meta">${escapeHtml(t("mdTags"))}: ${escapeHtml(item.tags.join(", "))}</p>` : "";
  const messages = item.messages
    .map((message) => {
      const rich = message.contentHtml?.trim();
      const renderedContent = rich
        ? `<div class="content rich-html">${rich}</div>`
        : `<div class="content">${renderRichText(message.content)}</div>`;
      return `
        <section class="turn">
          <h4>${escapeHtml(message.role.toUpperCase())}</h4>
          ${renderedContent}
        </section>
      `;
    })
    .join("\n");

  return `
    <article class="conversation">
      <h3>${headingPrefix}${escapeHtml(item.title)}</h3>
      <p class="meta">${escapeHtml(t("mdPlatform"))}: ${escapeHtml(platformLabel(item.platform))}</p>
      <p class="meta">${escapeHtml(t("mdSavedAt"))}: ${escapeHtml(formatDate(item.updatedAt))}</p>
      <p class="meta">${escapeHtml(t("mdSource"))}: ${escapeHtml(item.sourceUrl)}</p>
      ${tags}
      ${messages}
    </article>
  `;
}

async function openPrintTab(documentTitle: string, bodyHtml: string): Promise<boolean> {
  const styleVariant = getPdfStyleVariant();
  try {
    const response = await chrome.runtime.sendMessage({
      type: "SET_PRINT_JOB",
      payload: {
        title: documentTitle,
        bodyHtml,
        styleVariant,
        ui: {
          actionTitle: t("pdfActionTitle"),
          actionHint: t("pdfActionHint"),
          actionButton: t("pdfActionButton")
        }
      }
    }) as { ok: boolean; token?: string };
    if (!response.ok || !response.token) {
      return false;
    }
    const url = chrome.runtime.getURL(`print.html#${encodeURIComponent(response.token)}`);
    await chrome.tabs.create({ url });
    return true;
  } catch {
    return false;
  }
}

function getPdfStyleVariant(): PdfStyleVariant {
  const value = (pdfStyleSelect?.value ?? "notion").trim();
  if (value === "compact" || value === "source") {
    return value;
  }
  return "notion";
}

function hydratePdfStyleSelect(): void {
  const saved = window.localStorage.getItem("pdfStyleVariant");
  const value: PdfStyleVariant = saved === "compact" || saved === "source" ? saved : "notion";
  pdfStyleSelect.value = value;
}

async function exportSinglePdf(item: StoredConversation): Promise<boolean> {
  const body = `
    <h1>${escapeHtml(item.title)}</h1>
    ${renderConversationHtml(item)}
    <p class="footer">${escapeHtml(t("exportFooter"))}</p>
  `;
  return openPrintTab(item.title, body);
}

async function exportBatchPdf(items: StoredConversation[]): Promise<boolean> {
  const byPlatform: Record<string, StoredConversation[]> = {
    chatgpt: [],
    gemini: [],
    claude: [],
    doubao: [],
    deepseek: []
  };
  for (const item of items) {
    (byPlatform[item.platform] ?? byPlatform.chatgpt).push(item);
  }

  const orderedPlatforms: Array<keyof typeof byPlatform> = ["chatgpt", "gemini", "claude", "doubao", "deepseek"];
  let index = 1;
  const sections = orderedPlatforms
    .map((platform) => {
      const rows = byPlatform[platform];
      if (!rows || rows.length === 0) return "";
      const convHtml = rows.map((row) => renderConversationHtml(row, index++)).join("\n");
      return `<h2>${escapeHtml(tpl("platformSection", { platform: platformLabel(platform) }))}</h2>${convHtml}`;
    })
    .join("\n");

  const body = `
    <h1>${escapeHtml(t("exportTitle"))}</h1>
    <p class="meta">${escapeHtml(t("exportedAt"))}: ${escapeHtml(new Date().toLocaleString())}</p>
    <p class="meta">${escapeHtml(t("conversations"))}: ${escapeHtml(String(items.length))}</p>
    ${sections}
    <p class="footer">${escapeHtml(t("exportFooter"))}</p>
  `;
  return openPrintTab("ChatSaver PDF Export", body);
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
    setStatus(response.ok ? t("conversationNotFound") : response.error, true);
    return;
  }

  const row = response.row;
  detailEl.innerHTML = "";

  const title = document.createElement("h2");
  title.textContent = row.title;
  detailEl.appendChild(title);

  const meta = document.createElement("p");
  const tags = row.tags.length ? ` | ${t("mdTags")}: ${row.tags.join(", ")}` : "";
  meta.textContent = tpl("listSavedMeta", {
    platform: platformLabel(row.platform),
    time: formatDate(row.updatedAt),
    count: row.messages.length,
    tags
  });
  detailEl.appendChild(meta);

  const exportBtn = document.createElement("button");
  exportBtn.textContent = t("exportMarkdown");
  exportBtn.addEventListener("click", () => downloadMarkdown(row));
  detailEl.appendChild(exportBtn);

  const exportPdfBtn = document.createElement("button");
  exportPdfBtn.textContent = t("exportPdf");
  exportPdfBtn.className = "secondary";
  exportPdfBtn.style.marginLeft = "8px";
  exportPdfBtn.addEventListener("click", async () => {
    const ok = await exportSinglePdf(row);
    setStatus(ok ? t("exportPdfOpened") : t("exportPdfBlocked"), !ok);
  });
  detailEl.appendChild(exportPdfBtn);

  const exportJsonBtn = document.createElement("button");
  exportJsonBtn.textContent = t("exportJson");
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
    const tagText = row.tags.length ? row.tags.join(", ") : t("listNoTags");

    const btn = document.createElement("button");
    btn.className = "list-item";
    btn.innerHTML = `<strong>${row.title}</strong><span>${platformLabel(row.platform)} | ${formatDate(row.updatedAt)}</span><em>${t("listTagsPrefix")}${tagText}</em>`;
    btn.addEventListener("click", () => void loadDetail(row.id));

    li.appendChild(btn);
    listEl.appendChild(li);
  }
}

async function refreshList(query = ""): Promise<void> {
  const { fromIso, toIso } = getFilterRange();
  const tags = normalizeTagList(tagFilterInput.value);
  const platform = platformFilterSelect.value;
  const hasFilter = Boolean(fromIso || toIso || tags.length > 0 || (platform && platform !== "all"));
  const type = query.trim() || hasFilter ? "SEARCH_CONVERSATIONS" : "LIST_CONVERSATIONS";
  const response = (await chrome.runtime.sendMessage({ type, query, fromIso, toIso, tags, platform })) as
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
  setStatus(t("extractingPreview"));

  const response = (await chrome.runtime.sendMessage({ type: "PREVIEW_CURRENT_CONVERSATION" })) as
    | { ok: true; preview: ParsedConversation; duplicate: boolean }
    | { ok: false; error: string };

  if (!response.ok) {
    setStatus(withPlatformHint(response.error), true);
    clearStatusAdLine();
    saveBtn.disabled = false;
    return;
  }

  pendingPreview = response.preview;
  previewTitleInput.value = response.preview.title;
  previewTagsInput.value = "";
  previewMeta.textContent = response.duplicate
    ? tpl("previewMetaDuplicate", { count: response.preview.messages.length })
    : tpl("previewMeta", { count: response.preview.messages.length });
  setPreviewVisible(true);
  setStatus(t("reviewBeforeSave"));
  clearStatusAdLine();
  saveBtn.disabled = false;
});

confirmSaveBtn.addEventListener("click", async () => {
  if (!pendingPreview) {
    setStatus(t("noPendingPreview"), true);
    return;
  }

  confirmSaveBtn.disabled = true;
  setStatus(t("savingConversation"));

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
    setStatus(withPlatformHint(response.error), true);
    clearStatusAdLine();
    confirmSaveBtn.disabled = false;
    return;
  }

  if (response.duplicate && response.updated) {
    setStatus(tpl("updatedExisting", { count: response.count }));
  } else {
    setStatus(tpl("savedNew", { count: response.count }));
  }
  setStatusAdLine(pickRandomAdLine());

  confirmSaveBtn.disabled = false;
  resetPreview();
  await refreshList(searchInput.value);
});

cancelPreviewBtn.addEventListener("click", () => {
  resetPreview();
  setStatus(t("saveCancelled"));
  clearStatusAdLine();
});

searchInput.addEventListener("input", () => {
  void refreshList(searchInput.value);
});

tagFilterInput.addEventListener("input", () => {
  void refreshList(searchInput.value);
});

platformFilterSelect.addEventListener("change", () => {
  void refreshList(searchInput.value);
});

fromDateInput.addEventListener("change", () => {
  void refreshList(searchInput.value);
});

toDateInput.addEventListener("change", () => {
  void refreshList(searchInput.value);
});

clearFilterBtn.addEventListener("click", () => {
  platformFilterSelect.value = "all";
  tagFilterInput.value = "";
  fromDateInput.value = "";
  toDateInput.value = "";
  void refreshList(searchInput.value);
});

exportFilteredMdBtn.addEventListener("click", () => {
  if (currentRows.length === 0) {
    setStatus(t("noConversationsToExport"), true);
    return;
  }
  downloadBatchMarkdown(currentRows);
  setStatus(tpl("exportedCount", { count: currentRows.length }));
});

exportFilteredPdfBtn.addEventListener("click", async () => {
  if (currentRows.length === 0) {
    setStatus(t("exportPdfEmpty"), true);
    return;
  }
  const ok = await exportBatchPdf(currentRows);
  setStatus(ok ? t("exportPdfOpened") : t("exportPdfBlocked"), !ok);
});

importJsonBtn.addEventListener("click", () => {
  importJsonInput.value = "";
  importJsonInput.click();
});

importJsonInput.addEventListener("change", async () => {
  const file = importJsonInput.files?.[0];
  if (!file) return;

  try {
    const text = await file.text();
    const payload = JSON.parse(text) as unknown;
    const response = (await chrome.runtime.sendMessage({
      type: "IMPORT_CONVERSATIONS_JSON",
      payload
    })) as
      | { ok: true; imported: number; updated: number; skipped: number; total: number }
      | { ok: false; error: string };

    if (!response.ok) {
      setStatus(response.error || t("importError"), true);
      return;
    }

    setStatus(
      tpl("importFinished", {
        imported: response.imported,
        updated: response.updated,
        skipped: response.skipped
      })
    );
    await refreshList(searchInput.value);
  } catch {
    setStatus(t("invalidJson"), true);
  }
});

applyStaticI18n();
hydratePdfStyleSelect();
resetPreview();
setStatus(t("ready"));
void refreshList();
startHeroTicker();

pdfStyleSelect.addEventListener("change", () => {
  window.localStorage.setItem("pdfStyleVariant", getPdfStyleVariant());
});

