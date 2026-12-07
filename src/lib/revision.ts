/**
 * Revision sheet store (step 2.5, Flow F).
 *
 * Items live in the browser (localStorage) so Demo Mode works with no login
 * and no database — nothing here ever touches Supabase. Every localStorage
 * access is guarded for server rendering (Next.js prerender/SSR).
 */

export type RevisionSource = "decoder" | "polisher" | "viva";

export type RevisionItem = {
  id: string;
  source: RevisionSource;
  title: string;
  /** Plain markdown text of the saved result. */
  body: string;
  createdAt: string;
};

const STORAGE_KEY = "unibridge-revision-items-v1";

/**
 * Active storage scope: "" = Demo Mode (shared anonymous sheet), otherwise
 * the signed-in user's id. Set via setRevisionScope() after the session is
 * known; all reads/writes land in a per-user key so accounts never see each
 * other's sheets.
 */
let activeUserId = "";

export function setRevisionScope(userId: string | null): void {
  const next = userId ?? "";
  if (next !== activeUserId) {
    activeUserId = next;
    notifyIfChanged();
  }
}

function scopedKey(): string {
  return activeUserId ? `${STORAGE_KEY}:u:${activeUserId}` : `${STORAGE_KEY}:demo`;
}
const listeners = new Set<() => void>();

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function readItems(): RevisionItem[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(scopedKey());
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const items: RevisionItem[] = [];
    for (const entry of parsed) {
      const item = entry as Partial<RevisionItem> | null;
      if (
        item &&
        typeof item.id === "string" &&
        (item.source === "decoder" || item.source === "polisher" || item.source === "viva") &&
        typeof item.title === "string" &&
        typeof item.body === "string" &&
        typeof item.createdAt === "string"
      ) {
        items.push({
          id: item.id,
          source: item.source,
          title: item.title,
          body: item.body,
          createdAt: item.createdAt,
        });
      }
    }
    return items;
  } catch {
    // Corrupt or inaccessible storage: start empty rather than crash.
    return [];
  }
}

function writeItems(items: RevisionItem[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(scopedKey(), JSON.stringify(items));
  } catch {
    // Storage full or blocked: items stay in memory for this tab only.
  }
  for (const notify of listeners) notify();
}

function notifyIfChanged(): void {
  for (const notify of listeners) notify();
}

/** Cross-tab sync: another tab changed the sheet, refresh subscribers. */
function handleStorage(event: StorageEvent): void {
  if (event.key === scopedKey()) notifyIfChanged();
}

if (isBrowser()) {
  window.addEventListener("storage", handleStorage);
}

export function listRevisionItems(): RevisionItem[] {
  return readItems();
}

export function addRevisionItem(item: Omit<RevisionItem, "id" | "createdAt">): void {
  const items = readItems();
  items.push({
    ...item,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
  });
  writeItems(items);
}

export function removeRevisionItem(id: string): void {
  writeItems(readItems().filter((item) => item.id !== id));
}

/** Move the item at `index` one position up (towards the top of the sheet). */
export function moveRevisionItemUp(index: number): void {
  const items = readItems();
  if (index <= 0 || index >= items.length) return;
  [items[index - 1], items[index]] = [items[index], items[index - 1]];
  writeItems(items);
}

/** Move the item at `index` one position down. */
export function moveRevisionItemDown(index: number): void {
  const items = readItems();
  if (index < 0 || index >= items.length - 1) return;
  [items[index], items[index + 1]] = [items[index + 1], items[index]];
  writeItems(items);
}

/**
 * Subscribe to sheet changes; returns an unsubscribe function.
 * The callback also fires once on mount so subscribers get the current list.
 */
export function subscribeRevision(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

/** Build the downloadable Markdown document from the items in sheet order. */
export function buildRevisionMarkdown(items: RevisionItem[], title: string): string {
  const lines: string[] = [`# ${title}`, ``];
  if (items.length === 0) {
    lines.push("_No items on the revision sheet yet._", ``);
    return lines.join("\n");
  }
  items.forEach((item, index) => {
    lines.push(`## ${index + 1}. ${item.title}`, ``, `*Source: ${item.source} · ${new Date(item.createdAt).toLocaleString()}*`, ``, item.body.trim(), ``);
  });
  return lines.join("\n");
}
