import type { AnalyzeMenuBody } from "@workspace/api-client-react";

const KEY = "ghost-menu:last-draft";

export function saveDraft(body: AnalyzeMenuBody) {
  try {
    localStorage.setItem(KEY, JSON.stringify(body));
  } catch {
    /* ignore */
  }
}

export function loadDraft(): Partial<AnalyzeMenuBody> | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Partial<AnalyzeMenuBody>;
  } catch {
    return null;
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
