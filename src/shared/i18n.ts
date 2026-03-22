export type UiLocale = "zh" | "en";

export function detectUiLocale(): UiLocale {
  const lang = (
    (typeof chrome !== "undefined" && chrome.i18n?.getUILanguage ? chrome.i18n.getUILanguage() : "") ||
    (typeof navigator !== "undefined" ? navigator.language : "") ||
    "en"
  ).toLowerCase();
  return lang.startsWith("zh") ? "zh" : "en";
}

