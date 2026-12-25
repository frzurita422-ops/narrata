"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BookMarked,
  BookOpen,
  BookPlus,
  CheckCircle2,
  Clock,
  Download,
  GraduationCap,
  Heart,
  Highlighter,
  Search,
  Settings,
  Shuffle,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { ALL_CATEGORIES, BOOK_BY_ID, BOOK_CATALOG, CATEGORY_COUNTS } from "@/data/books";
import { CAREER_PATHS } from "@/data/careerPaths";
import { BookCategory, BookItem, UserLibraryState } from "@/types/narrata";
import { BookCover } from "./BookCover";
import { CareerPathsView } from "./CareerPathsView";
import { exportHighlightsMarkdown, formatBytes } from "@/lib/storage";

export type LibraryTab =
  | "discover"
  | "careers"
  | "favorites"
  | "history"
  | "saved"
  | "highlights";

export interface SavedChapterSummary {
  key: string;
  bookId: string;
  chapterNumber: number;
  savedAt: number;
  byteSize: number;
  narratorStyle: string;
  chapterTitle: string;
  bookTitle: string;
}

interface LibraryViewProps {
  state: UserLibraryState;
  savedChapters: SavedChapterSummary[];
  onSelectBook: (book: BookItem) => void;
  onToggleFavorite: (bookId: string) => void;
  onToggleBookComplete: (bookId: string) => void;
  onToggleShuffleRecommendations: () => void;
  onDeleteCustomBook: (bookId: string) => void;
  onOpenCreateBook: () => void;
  onOpenAppSettings: () => void;
  onOpenSavedChapter: (bookId: string, chapterNumber: number) => void;
  onDeleteSavedChapter: (key: string) => void;
  onClearAllSavedChapters: () => void;
  onDeleteHighlight: (id: string) => void;
  onOpenDemoChapter: () => void;
}

const PAGE_SIZE = 36;

function seededShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = seed | 0;
  const nextRand = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function LibraryView({
  state,
  savedChapters,
  onSelectBook,
  onToggleFavorite,
  onToggleBookComplete,
  onToggleShuffleRecommendations,
  onDeleteCustomBook,
  onOpenCreateBook,
  onOpenAppSettings,
  onOpenSavedChapter,
  onDeleteSavedChapter,
  onClearAllSavedChapters,
  onDeleteHighlight,
  onOpenDemoChapter,
}: LibraryViewProps) {
  const [activeTab, setActiveTab] = useState<LibraryTab>("discover");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<BookCategory | "All">(
    "All"
  );
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [shuffleSeed, setShuffleSeed] = useState(1);
  const [shuffledCategories, setShuffledCategories] =
    useState<BookCategory[]>(ALL_CATEGORIES);

  // Shuffle topic pills and homepage recommendation seed fresh on every page load
  useEffect(() => {
    const freshSeed = Math.floor(Math.random() * 1_000_000) + 1;
    setShuffleSeed(freshSeed);
    setShuffledCategories(seededShuffle(ALL_CATEGORIES, freshSeed + 97));
  }, []);

  const completedByBook = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const key of Object.keys(state.completedChapters)) {
      const [bookId] = key.split("::");
      counts[bookId] = (counts[bookId] ?? 0) + 1;
    }
    return counts;
  }, [state.completedChapters]);

  const savedByBook = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of savedChapters) {
      counts[item.bookId] = (counts[item.bookId] ?? 0) + 1;
    }
    return counts;
  }, [savedChapters]);

  const totalSavedBytes = useMemo(
    () => savedChapters.reduce((sum, item) => sum + item.byteSize, 0),
    [savedChapters]
  );

  const allBooks = useMemo(
    () => [...state.customBooks, ...BOOK_CATALOG],
    [state.customBooks]
  );

  const bookLookup = useMemo(() => {
    const map: Record<string, BookItem> = { ...BOOK_BY_ID };
    for (const cb of state.customBooks) {
      map[cb.id] = cb;
    }
    return map;
  }, [state.customBooks]);

  const filteredBooks = useMemo(() => {
    let source: BookItem[] = allBooks;

    if (activeTab === "favorites") {
      source = state.favorites
        .map((id) => bookLookup[id])
        .filter((b): b is BookItem => Boolean(b));
    } else if (activeTab === "history") {
      source = state.history
        .map((h) => bookLookup[h.bookId])
        .filter((b): b is BookItem => Boolean(b));
    }

    if (selectedCategory !== "All" && activeTab === "discover") {
      source = source.filter((b) => b.category === selectedCategory);
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      source = source.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.subtitle.toLowerCase().includes(q) ||
          b.byline.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q) ||
          b.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    if (
      activeTab === "discover" &&
      state.appSettings.shuffleRecommendations &&
      !q
    ) {
      // Keep user's custom books pinned first, shuffle the rest for fresh discovery
      const custom = source.filter((b) => b.id.startsWith("custom-"));
      const catalog = source.filter((b) => !b.id.startsWith("custom-"));
      return [...custom, ...seededShuffle(catalog, shuffleSeed)];
    }

    return source;
  }, [
    activeTab,
    selectedCategory,
    searchQuery,
    state.favorites,
    state.history,
    state.appSettings.shuffleRecommendations,
    allBooks,
    bookLookup,
    shuffleSeed,
  ]);

  const displayedBooks = useMemo(
    () => filteredBooks.slice(0, visibleCount),
    [filteredBooks, visibleCount]
  );

  const handleDownloadHighlights = () => {
    const md = exportHighlightsMarkdown(state.highlights);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "narrata-highlights.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  const completedTotal = Object.keys(state.completedChapters).length;

  return (
    <div className="min-h-screen bg-[#f6f1e7] text-stone-900 pb-24">
      {/* Sticky Top Kindle Header */}
      <header className="sticky top-0 z-30 border-b border-stone-200/90 bg-[#f6f1e7]/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-3.5 pb-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Brand */}
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-amber-300 shadow-sm">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-reader-editorial text-xl font-bold tracking-tight text-stone-900 leading-none">
                  Narrata
                </h1>
                <p className="text-[11px] font-medium text-stone-500 mt-0.5">
                  {allBooks.length.toLocaleString()} Books · {completedTotal}{" "}
                  Chapters Read
                </p>
              </div>
            </div>

            {/* Search Input */}
            <div className="order-3 w-full sm:order-2 sm:w-auto sm:flex-1 sm:max-w-md">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  placeholder={`Search ${allBooks.length.toLocaleString()} titles, math, AI, classics...`}
                  className="w-full rounded-full border border-stone-300/90 bg-white/90 py-2 pl-10 pr-9 text-sm text-stone-800 placeholder:text-stone-400 shadow-xs focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Top-Right Actions: New Book, Settings, Try Reader */}
            <div className="order-2 sm:order-3 flex items-center gap-1.5">
              <button
                onClick={onOpenCreateBook}
                title="Create your own custom book"
                className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-800 shadow-xs hover:bg-stone-50 active:scale-[0.98] transition"
              >
                <BookPlus className="h-3.5 w-3.5 text-amber-700" />
                <span className="hidden md:inline">New Book</span>
              </button>

              <button
                onClick={onOpenAppSettings}
                title="General App Settings"
                aria-label="General App Settings"
                className="inline-flex items-center justify-center rounded-full border border-stone-300 bg-white p-2 text-stone-700 shadow-xs hover:bg-stone-50 transition"
              >
                <Settings className="h-4 w-4" />
              </button>

              <button
                onClick={onOpenDemoChapter}
                className="inline-flex items-center gap-1.5 rounded-full bg-amber-700 px-3.5 py-2 text-xs font-semibold text-amber-50 shadow-xs hover:bg-amber-800 active:scale-[0.98] transition"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Try Reader</span>
              </button>
            </div>
          </div>

          {/* Primary Navigation Tabs */}
          <nav className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            {(
              [
                {
                  id: "discover",
                  label: "Library",
                  count: allBooks.length,
                  icon: BookOpen,
                },
                {
                  id: "careers",
                  label: "Career Paths",
                  count: CAREER_PATHS.length,
                  icon: GraduationCap,
                },
                {
                  id: "favorites",
                  label: "Favorites",
                  count: state.favorites.length,
                  icon: Heart,
                },
                {
                  id: "history",
                  label: "Recent",
                  count: state.history.length,
                  icon: Clock,
                },
                {
                  id: "saved",
                  label: "Saved Chapters",
                  count: savedChapters.length,
                  icon: BookMarked,
                },
                {
                  id: "highlights",
                  label: "Highlights",
                  count: state.highlights.length,
                  icon: Highlighter,
                },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    isActive
                      ? "bg-stone-900 text-amber-50 shadow-xs"
                      : "bg-stone-200/70 text-stone-700 hover:bg-stone-300/70"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      isActive
                        ? "bg-white/15 text-amber-200"
                        : "bg-stone-300/80 text-stone-700"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Category Filter Shelf (Discover Tab) */}
        {activeTab === "discover" && (
          <div className="border-t border-stone-200/70 bg-[#efe9dc]/80">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 py-2 flex items-center gap-2 overflow-x-auto">
              <button
                onClick={() => {
                  setSelectedCategory("All");
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`shrink-0 rounded-lg px-3 py-1 text-xs font-medium transition ${
                  selectedCategory === "All"
                    ? "bg-amber-700 text-white shadow-xs"
                    : "bg-white/75 text-stone-700 hover:bg-white border border-stone-200"
                }`}
              >
                All Topics ({BOOK_CATALOG.length})
              </button>
              {shuffledCategories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setVisibleCount(PAGE_SIZE);
                    }}
                    className={`shrink-0 rounded-lg px-3 py-1 text-xs font-medium transition ${
                      active
                        ? "bg-amber-700 text-white shadow-xs"
                        : "bg-white/75 text-stone-700 hover:bg-white border border-stone-200"
                    }`}
                  >
                    {cat}{" "}
                    <span className="opacity-70">({CATEGORY_COUNTS[cat]})</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 pt-5">
        {/* Career Paths View */}
        {activeTab === "careers" && (
          <CareerPathsView
            state={state}
            onSelectBook={onSelectBook}
            onToggleBookComplete={onToggleBookComplete}
          />
        )}

        {/* Book Grid Views (Discover / Favorites / Recent) */}
        {(activeTab === "discover" ||
          activeTab === "favorites" ||
          activeTab === "history") && (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-stone-500">
                Showing{" "}
                <span className="font-semibold text-stone-800">
                  {displayedBooks.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-stone-800">
                  {filteredBooks.length.toLocaleString()}
                </span>{" "}
                {activeTab === "favorites"
                  ? "favorited books"
                  : activeTab === "history"
                  ? "recently opened books"
                  : selectedCategory === "All"
                  ? "books"
                  : `books in ${selectedCategory}`}
              </p>
              <div className="flex items-center gap-2">
                {activeTab === "discover" && !searchQuery.trim() && (
                  <>
                    <button
                      onClick={onToggleShuffleRecommendations}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                        state.appSettings.shuffleRecommendations
                          ? "bg-amber-700 text-white shadow-xs"
                          : "border border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
                      }`}
                    >
                      <Shuffle className="h-3 w-3" />
                      <span>
                        Randomize:{" "}
                        {state.appSettings.shuffleRecommendations ? "On" : "Off"}
                      </span>
                    </button>
                    {state.appSettings.shuffleRecommendations && (
                      <button
                        onClick={() => {
                          setShuffleSeed((s) => s + 17);
                          setVisibleCount(PAGE_SIZE);
                        }}
                        className="rounded-full border border-stone-300 bg-white px-2.5 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-50 transition"
                      >
                        Shuffle Again
                      </button>
                    )}
                  </>
                )}
                {selectedCategory !== "All" && activeTab === "discover" && (
                  <button
                    onClick={() => setSelectedCategory("All")}
                    className="text-xs font-semibold text-amber-800 hover:underline"
                  >
                    Clear filter
                  </button>
                )}
              </div>
            </div>

            {displayedBooks.length === 0 ? (
              <div className="rounded-2xl border border-stone-200 bg-white/70 p-10 text-center">
                <BookOpen className="mx-auto h-9 w-9 text-stone-400" />
                <h2 className="mt-3 font-reader-editorial text-lg font-bold text-stone-800">
                  {activeTab === "favorites"
                    ? "No favorited books yet"
                    : activeTab === "history"
                    ? "Your recent shelf is empty"
                    : "No matching books found"}
                </h2>
                <p className="mt-1 text-sm text-stone-500">
                  {activeTab === "favorites"
                    ? "Tap the heart icon on any book to pin it to your personal shelf."
                    : activeTab === "history"
                    ? "Open any book from the Library and it will appear here automatically."
                    : "Try a broader keyword or clear the topic filter."}
                </p>
              </div>
            ) : (
              <>
                <div
                  className={
                    state.appSettings.compactShelf
                      ? "grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-x-3 gap-y-5"
                      : "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-4 gap-y-6"
                  }
                >
                  {displayedBooks.map((book) => {
                    const isFav = state.favorites.includes(book.id);
                    const isCustom = book.id.startsWith("custom-");
                    const doneCount = completedByBook[book.id] ?? 0;
                    const savedCount = savedByBook[book.id] ?? 0;

                    return (
                      <div key={book.id} className="group flex flex-col">
                        <div className="relative">
                          <button
                            onClick={() => onSelectBook(book)}
                            className="block w-full text-left focus:outline-none"
                          >
                            <BookCover
                              book={book}
                              completedCount={doneCount}
                              className="group-hover:-translate-y-1 group-active:scale-[0.98]"
                            />
                          </button>

                          {/* Custom Book Delete Badge */}
                          {isCustom && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteCustomBook(book.id);
                              }}
                              title="Delete custom book"
                              className="absolute left-2.5 top-2 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white/90 hover:bg-rose-600 transition"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}

                          {/* Favorite Heart Badge */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleFavorite(book.id);
                            }}
                            aria-label={
                              isFav
                                ? "Remove from favorites"
                                : "Add to favorites"
                            }
                            className={`absolute right-2 top-2 z-20 flex h-7 w-7 items-center justify-center rounded-full backdrop-blur-md transition ${
                              isFav
                                ? "bg-rose-600 text-white shadow-sm"
                                : "bg-black/35 text-white/85 hover:bg-black/55"
                            }`}
                          >
                            <Heart
                              className={`h-3.5 w-3.5 ${
                                isFav ? "fill-current" : ""
                              }`}
                            />
                          </button>

                          {/* Saved Offline Indicator */}
                          {savedCount > 0 && (
                            <div
                              title={`${savedCount} saved chapter(s) on device`}
                              className="pointer-events-none absolute left-2.5 bottom-2 z-20 flex items-center gap-1 rounded-full bg-emerald-600/95 px-2 py-0.5 text-[9px] font-bold text-white shadow-xs"
                            >
                              <BookMarked className="h-2.5 w-2.5" />
                              <span>{savedCount}</span>
                            </div>
                          )}
                        </div>

                        <button
                          onClick={() => onSelectBook(book)}
                          className="mt-2 text-left"
                        >
                          <h3 className="text-xs font-semibold text-stone-900 line-clamp-2 leading-snug group-hover:text-amber-800">
                            {book.title}
                          </h3>
                          <p className="mt-0.5 text-[11px] text-stone-500 truncate">
                            {book.chapters.length} chapters ·{" "}
                            {book.category.split("&")[0].trim()}
                          </p>
                        </button>
                      </div>
                    );
                  })}
                </div>

                {visibleCount < filteredBooks.length && (
                  <div className="mt-8 flex justify-center">
                    <button
                      onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                      className="rounded-full border border-stone-300 bg-white px-6 py-2.5 text-sm font-semibold text-stone-800 shadow-xs hover:bg-stone-50 active:scale-[0.98] transition"
                    >
                      Load More Books (
                      {(filteredBooks.length - visibleCount).toLocaleString()}{" "}
                      remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}

        {/* Saved Chapters View (IndexedDB Storage Manager) */}
        {activeTab === "saved" && (
          <div className="max-w-4xl mx-auto">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white/85 p-4 shadow-xs">
              <div>
                <h2 className="font-reader-editorial text-lg font-bold text-stone-900">
                  Saved Chapters on This Device
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  {savedChapters.length} chapters stored locally (
                  {formatBytes(totalSavedBytes)}). Deleting a chapter frees space
                  while keeping your Completed checkmarks and Favorites intact.
                </p>
              </div>
              {savedChapters.length > 0 && (
                <button
                  onClick={onClearAllSavedChapters}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear All Saved</span>
                </button>
              )}
            </div>

            {savedChapters.length === 0 ? (
              <div className="rounded-2xl border border-stone-200 bg-white/70 p-10 text-center">
                <BookMarked className="mx-auto h-9 w-9 text-stone-400" />
                <h3 className="mt-3 font-reader-editorial text-lg font-bold text-stone-800">
                  No chapters saved yet
                </h3>
                <p className="mt-1 text-sm text-stone-500">
                  Open any book, pick a chapter, generate its JSON with your AI,
                  and upload it to read offline anytime.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {savedChapters.map((item) => {
                  const isDone = Boolean(state.completedChapters[item.key]);
                  return (
                    <div
                      key={item.key}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white/90 p-4 shadow-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                            Ch. {item.chapterNumber}
                          </span>
                          <span className="text-xs font-medium text-stone-500 truncate">
                            {item.bookTitle}
                          </span>
                          {isDone && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                              <CheckCircle2 className="h-3 w-3" />
                              Read
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1 font-reader-editorial text-base font-bold text-stone-900 truncate">
                          {item.chapterTitle}
                        </h3>
                        <p className="mt-0.5 text-xs text-stone-500">
                          Narrated as{" "}
                          <span className="font-semibold text-stone-700">
                            {item.narratorStyle}
                          </span>{" "}
                          · {formatBytes(item.byteSize)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            onOpenSavedChapter(item.bookId, item.chapterNumber)
                          }
                          className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-amber-50 hover:bg-stone-800 transition"
                        >
                          Read Now
                        </button>
                        <button
                          onClick={() => onDeleteSavedChapter(item.key)}
                          aria-label="Delete saved chapter"
                          className="rounded-xl border border-stone-200 p-2 text-stone-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 transition"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Highlights View */}
        {activeTab === "highlights" && (
          <div className="max-w-4xl mx-auto">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white/85 p-4 shadow-xs">
              <div>
                <h2 className="font-reader-editorial text-lg font-bold text-stone-900">
                  Saved Highlights & Margin Notes
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  {state.highlights.length} passages captured across your
                  reading sessions.
                </p>
              </div>
              {state.highlights.length > 0 && (
                <button
                  onClick={handleDownloadHighlights}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-semibold text-amber-50 hover:bg-stone-800 transition"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export Markdown</span>
                </button>
              )}
            </div>

            {state.highlights.length === 0 ? (
              <div className="rounded-2xl border border-stone-200 bg-white/70 p-10 text-center">
                <Highlighter className="mx-auto h-9 w-9 text-stone-400" />
                <h3 className="mt-3 font-reader-editorial text-lg font-bold text-stone-800">
                  No highlights yet
                </h3>
                <p className="mt-1 text-sm text-stone-500">
                  Tap any paragraph inside the Kindle reader to highlight it in
                  color or attach a personal note.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {state.highlights.map((h) => {
                  const borderMap = {
                    amber: "border-l-amber-400 bg-amber-50/60",
                    sage: "border-l-emerald-400 bg-emerald-50/50",
                    sky: "border-l-sky-400 bg-sky-50/50",
                    rose: "border-l-rose-400 bg-rose-50/50",
                  };
                  return (
                    <div
                      key={h.id}
                      className={`rounded-2xl border border-stone-200 border-l-4 p-4 shadow-xs ${borderMap[h.color]}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                          {h.bookTitle} · {h.chapterTitle}
                        </p>
                        <button
                          onClick={() => onDeleteHighlight(h.id)}
                          aria-label="Delete highlight"
                          className="text-stone-400 hover:text-rose-600 transition"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <blockquote className="mt-2 font-reader-serif text-sm leading-relaxed text-stone-800">
                        &ldquo;{h.excerpt}&rdquo;
                      </blockquote>
                      {h.note && (
                        <p className="mt-2 rounded-lg bg-white/80 px-3 py-2 text-xs text-stone-700 border border-stone-200/70">
                          <span className="font-semibold text-stone-900">
                            Note:
                          </span>{" "}
                          {h.note}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
