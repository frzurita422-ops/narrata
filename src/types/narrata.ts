export type BookCategory =
  | "Science & Physics"
  | "History & Civilizations"
  | "Psychology & Mind"
  | "Strategy & Power"
  | "Philosophy & Wisdom"
  | "Economics & Wealth"
  | "Technology & Future"
  | "Biology & Nature"
  | "Biographies & Icons"
  | "Classic & Literary Fiction"
  | "Mystery & Thrillers"
  | "Sci-Fi & Speculative"
  | "Fantasy & Myth"
  | "Cooking & Craft"
  | "Health & Longevity"
  | "Art, Design & Music"
  | "Language Learning";

export type CoverStyle =
  | "classic-band"
  | "minimal-editorial"
  | "spine-accent"
  | "arch-frame"
  | "bold-block"
  | "ruled-ledger";

export interface BookChapterOutline {
  number: number;
  title: string;
  focus: string;
}

export interface BookItem {
  id: string;
  title: string;
  subtitle: string;
  byline: string;
  category: BookCategory;
  yearTag: string;
  coverPalette: [string, string, string]; // [bg, accent, text]
  coverStyle: CoverStyle;
  synopsis: string;
  tags: string[];
  chapters: BookChapterOutline[];
}

export interface NarratorProfile {
  id: string;
  name: string;
  tagline: string;
  vibe: string;
  cadence: string;
  rhetoricalSignature: string;
  metaphorStyle: string;
  openingHook: string;
  antiDriftGuardrail: string;
  accentColor: string;
}

export type DifficultyLevel = "accessible" | "general" | "deep" | "scholarly";
export type CefrLevel = "A0" | "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
export type PacingStyle = "brisk" | "balanced" | "immersive";
export type MetaphorDensity = "light" | "moderate" | "rich";

export interface PromptSettings {
  narratorId: string; // narrator id or "random"
  targetPages: number; // 5 to 50
  difficulty: DifficultyLevel; // Topic Depth
  cefrLevel: CefrLevel; // Language & Reading Comprehension Level (A0–C2)
  nativeLanguage: string; // Base / explanation language (default: English)
  pacing: PacingStyle;
  metaphorDensity: MetaphorDensity;
  includeKeyTakeaways: boolean;
  includeReflectionPrompts: boolean;
  includeMathLatex: boolean;
  includeCodeBlocks: boolean;
  askFollowUpQuestions: boolean;
  subchapterCount: number; // 0 = auto (scales with length), or explicit count
  language: string; // Reading / target practice language
  customNote: string;
}

// JSON Schema uploaded by user (AI-generated chapter)
export type ChapterBlockType =
  | "paragraph"
  | "heading"
  | "pullquote"
  | "callout"
  | "scene_break"
  | "list"
  | "dialogue"
  | "math"
  | "theorem"
  | "proof"
  | "code";

export interface ChapterBlock {
  id: string;
  type: ChapterBlockType;
  text?: string;
  title?: string;
  speaker?: string;
  items?: string[];
  latex?: string;
  label?: string;
  code?: string;
  language?: string;
  caption?: string;
}

export interface ChapterContent {
  schemaVersion: string;
  bookId?: string;
  bookTitle: string;
  chapterNumber: number;
  chapterTitle: string;
  narratorStyle: string;
  estimatedPages: number;
  difficulty: string;
  epigraph?: {
    quote: string;
    attribution?: string;
  };
  blocks: ChapterBlock[];
  keyTakeaways?: string[];
  reflectionPrompts?: string[];
}

export interface SavedChapterRecord {
  key: string; // `${bookId}::${chapterNumber}`
  bookId: string;
  chapterNumber: number;
  savedAt: number;
  byteSize: number;
  content: ChapterContent;
}

export type HighlightColor = "amber" | "sage" | "sky" | "rose";

export interface ChapterHighlight {
  id: string;
  chapterKey: string;
  bookTitle: string;
  chapterTitle: string;
  blockId: string;
  excerpt: string;
  note?: string;
  color: HighlightColor;
  createdAt: number;
}

export type ReaderTheme = "paper" | "sepia" | "slate" | "oled";
export type ReaderFont = "serif" | "editorial" | "sans" | "mono";
export type ReaderLayout = "paginated" | "scroll";

export interface ReaderSettings {
  theme: ReaderTheme;
  font: ReaderFont;
  fontSize: number; // 15 to 26
  lineHeight: number; // 1.45 to 2.1
  marginSize: "compact" | "comfortable" | "wide";
  layout: ReaderLayout;
  ttsRate: number; // 0.75 to 2.0
  ttsVoiceURI: string;
}

export interface HistoryEntry {
  bookId: string;
  lastOpenedAt: number;
  lastChapterNumber?: number;
}

export interface ReadingProgress {
  chapterKey: string;
  pageIndex: number;
  totalPages: number;
  updatedAt: number;
}

export interface AppSettings {
  uiFontSize: 14 | 16 | 18 | 20;
  showBookProgress: boolean;
  compactShelf: boolean;
  autoMarkCompleteOnLastPage: boolean;
  shuffleRecommendations: boolean;
}

export interface UserLibraryState {
  favorites: string[]; // bookIds
  history: HistoryEntry[];
  completedChapters: Record<string, number>; // chapterKey -> timestamp
  completedBooks: Record<string, number>; // bookId -> timestamp (for career path tracking)
  bookmarks: Record<string, number[]>; // chapterKey -> page indices
  highlights: ChapterHighlight[];
  progress: Record<string, ReadingProgress>;
  customBooks: BookItem[];
  appSettings: AppSettings;
  promptSettings: PromptSettings;
  readerSettings: ReaderSettings;
}
