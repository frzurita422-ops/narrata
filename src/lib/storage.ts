import {
  AppSettings,
  ChapterContent,
  ChapterHighlight,
  PromptSettings,
  ReaderSettings,
  SavedChapterRecord,
  UserLibraryState,
} from "@/types/narrata";

const STATE_KEY = "narrata_user_state_v1";
const DB_NAME = "narrata_chapters_db";
const DB_VERSION = 1;
const STORE_NAME = "chapters";

export const DEFAULT_APP_SETTINGS: AppSettings = {
  uiFontSize: 16,
  showBookProgress: true,
  compactShelf: false,
  autoMarkCompleteOnLastPage: false,
  shuffleRecommendations: true,
};

export const DEFAULT_PROMPT_SETTINGS: PromptSettings = {
  narratorId: "harari",
  targetPages: 15,
  difficulty: "general",
  cefrLevel: "C1",
  nativeLanguage: "English",
  pacing: "balanced",
  metaphorDensity: "moderate",
  includeKeyTakeaways: true,
  includeReflectionPrompts: false,
  includeMathLatex: false,
  includeCodeBlocks: false,
  askFollowUpQuestions: true,
  subchapterCount: 0,
  language: "English",
  customNote: "",
};

export const DEFAULT_READER_SETTINGS: ReaderSettings = {
  theme: "sepia",
  font: "serif",
  fontSize: 19,
  lineHeight: 1.72,
  marginSize: "comfortable",
  layout: "paginated",
  ttsRate: 1.0,
  ttsVoiceURI: "",
};

export const DEFAULT_LIBRARY_STATE: UserLibraryState = {
  favorites: [
    "book-universal-language-blueprint",
    "book-homo-brief-saga",
    "book-42-rules-political-dominance",
    "book-supremacy-of-the-quantum",
    "book-baby-rudin-real-analysis",
    "book-navier-stokes-ai-proof",
  ],
  history: [],
  completedChapters: {},
  completedBooks: {},
  bookmarks: {},
  highlights: [],
  progress: {},
  customBooks: [],
  appSettings: DEFAULT_APP_SETTINGS,
  promptSettings: DEFAULT_PROMPT_SETTINGS,
  readerSettings: DEFAULT_READER_SETTINGS,
};

export function makeChapterKey(bookId: string, chapterNumber: number): string {
  return `${bookId}::${chapterNumber}`;
}

export function loadLibraryState(): UserLibraryState {
  if (typeof window === "undefined") return DEFAULT_LIBRARY_STATE;
  try {
    const raw = window.localStorage.getItem(STATE_KEY);
    if (!raw) return DEFAULT_LIBRARY_STATE;
    const parsed = JSON.parse(raw) as Partial<UserLibraryState>;
    let favorites = Array.isArray(parsed.favorites)
      ? parsed.favorites
      : DEFAULT_LIBRARY_STATE.favorites;

    // One-time seed so returning users also get the Universal Language Blueprint favorited by default
    const seedFlag = "narrata_seed_universal_lang_fav_v1";
    if (!window.localStorage.getItem(seedFlag)) {
      if (!favorites.includes("book-universal-language-blueprint")) {
        favorites = ["book-universal-language-blueprint", ...favorites];
      }
      window.localStorage.setItem(seedFlag, "1");
    }

    return {
      favorites,
      history: Array.isArray(parsed.history) ? parsed.history : [],
      completedChapters: parsed.completedChapters ?? {},
      completedBooks: parsed.completedBooks ?? {},
      bookmarks: parsed.bookmarks ?? {},
      highlights: Array.isArray(parsed.highlights) ? parsed.highlights : [],
      progress: parsed.progress ?? {},
      customBooks: Array.isArray(parsed.customBooks) ? parsed.customBooks : [],
      appSettings: {
        ...DEFAULT_APP_SETTINGS,
        ...(parsed.appSettings ?? {}),
      },
      promptSettings: {
        ...DEFAULT_PROMPT_SETTINGS,
        ...(parsed.promptSettings ?? {}),
      },
      readerSettings: {
        ...DEFAULT_READER_SETTINGS,
        ...(parsed.readerSettings ?? {}),
      },
    };
  } catch {
    return DEFAULT_LIBRARY_STATE;
  }
}

export function saveLibraryState(state: UserLibraryState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

// ---------- IndexedDB Chapter Storage (lightweight + 1-click delete) ----------

function openChapterDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "key" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("Failed to open IndexedDB"));
  });
}

export async function saveChapterToDb(
  bookId: string,
  chapterNumber: number,
  content: ChapterContent
): Promise<SavedChapterRecord> {
  const key = makeChapterKey(bookId, chapterNumber);
  const serialized = JSON.stringify(content);
  const record: SavedChapterRecord = {
    key,
    bookId,
    chapterNumber,
    savedAt: Date.now(),
    byteSize: new Blob([serialized]).size,
    content,
  };
  try {
    const db = await openChapterDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Graceful fallback if IndexedDB is blocked in private mode
  }
  return record;
}

export async function loadChapterFromDb(
  bookId: string,
  chapterNumber: number
): Promise<SavedChapterRecord | null> {
  const key = makeChapterKey(bookId, chapterNumber);
  try {
    const db = await openChapterDb();
    const result = await new Promise<SavedChapterRecord | null>(
      (resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const req = tx.objectStore(STORE_NAME).get(key);
        req.onsuccess = () =>
          resolve((req.result as SavedChapterRecord | undefined) ?? null);
        req.onerror = () => reject(req.error);
      }
    );
    db.close();
    return result;
  } catch {
    return null;
  }
}

export async function listSavedChapterMeta(): Promise<
  Array<{
    key: string;
    bookId: string;
    chapterNumber: number;
    savedAt: number;
    byteSize: number;
    narratorStyle: string;
    chapterTitle: string;
    bookTitle: string;
  }>
> {
  try {
    const db = await openChapterDb();
    const records = await new Promise<SavedChapterRecord[]>(
      (resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const req = tx.objectStore(STORE_NAME).getAll();
        req.onsuccess = () =>
          resolve((req.result as SavedChapterRecord[]) ?? []);
        req.onerror = () => reject(req.error);
      }
    );
    db.close();
    return records
      .map((r) => ({
        key: r.key,
        bookId: r.bookId,
        chapterNumber: r.chapterNumber,
        savedAt: r.savedAt,
        byteSize: r.byteSize,
        narratorStyle: r.content.narratorStyle,
        chapterTitle: r.content.chapterTitle,
        bookTitle: r.content.bookTitle,
      }))
      .sort((a, b) => b.savedAt - a.savedAt);
  } catch {
    return [];
  }
}

export async function deleteChapterFromDb(key: string): Promise<void> {
  try {
    const db = await openChapterDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
}

export async function clearAllChaptersFromDb(): Promise<void> {
  try {
    const db = await openChapterDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
}

export function exportHighlightsMarkdown(
  highlights: ChapterHighlight[],
  filterTitle?: string
): string {
  const header = filterTitle
    ? `# Narrata Highlights — ${filterTitle}\n\n`
    : `# Narrata Reading Highlights\n\n`;
  if (highlights.length === 0) {
    return `${header}_No highlights saved yet._\n`;
  }
  const grouped = new Map<string, ChapterHighlight[]>();
  for (const h of highlights) {
    const groupKey = `${h.bookTitle} — ${h.chapterTitle}`;
    const list = grouped.get(groupKey) ?? [];
    list.push(h);
    grouped.set(groupKey, list);
  }
  let md = header;
  for (const [group, items] of grouped.entries()) {
    md += `## ${group}\n\n`;
    for (const item of items) {
      md += `> "${item.excerpt}"\n`;
      if (item.note?.trim()) {
        md += `- **Note:** ${item.note.trim()}\n`;
      }
      md += `\n`;
    }
  }
  return md;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
