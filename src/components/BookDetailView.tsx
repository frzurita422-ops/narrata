"use client";

import React from "react";
import {
  ArrowLeft,
  BookMarked,
  CheckCircle2,
  ChevronRight,
  Circle,
  Heart,
  Sparkles,
} from "lucide-react";
import { BookChapterOutline, BookItem, UserLibraryState } from "@/types/narrata";
import { makeChapterKey } from "@/lib/storage";
import { BookCover } from "./BookCover";

interface BookDetailViewProps {
  book: BookItem;
  state: UserLibraryState;
  savedChapterKeys: Set<string>;
  onBack: () => void;
  onToggleFavorite: (bookId: string) => void;
  onToggleChapterComplete: (bookId: string, chapterNumber: number) => void;
  onSelectChapterStudio: (chapter: BookChapterOutline) => void;
  onReadSavedChapter: (chapter: BookChapterOutline) => void;
}

export function BookDetailView({
  book,
  state,
  savedChapterKeys,
  onBack,
  onToggleFavorite,
  onToggleChapterComplete,
  onSelectChapterStudio,
  onReadSavedChapter,
}: BookDetailViewProps) {
  const isFav = state.favorites.includes(book.id);
  const completedCount = book.chapters.filter((ch) =>
    Boolean(state.completedChapters[makeChapterKey(book.id, ch.number)])
  ).length;
  const pct = Math.round((completedCount / book.chapters.length) * 100);

  return (
    <div className="min-h-screen bg-[#f6f1e7] text-stone-900 pb-20">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-stone-200/90 bg-[#f6f1e7]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 sm:px-6 py-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold text-stone-700 hover:bg-stone-200/70 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Library</span>
          </button>

          <button
            onClick={() => onToggleFavorite(book.id)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              isFav
                ? "bg-rose-600 text-white shadow-xs"
                : "border border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${isFav ? "fill-current" : ""}`} />
            <span>{isFav ? "Favorited" : "Add to Favorites"}</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 sm:px-6 pt-6">
        {/* Book Hero Card */}
        <section className="flex flex-col sm:flex-row gap-6 rounded-3xl border border-stone-200/90 bg-white/85 p-5 sm:p-7 shadow-xs">
          <div className="w-40 sm:w-48 shrink-0 mx-auto sm:mx-0">
            <BookCover book={book} size="lg" completedCount={completedCount} />
          </div>

          <div className="flex-1 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-amber-100 px-3 py-0.5 text-[11px] font-bold text-amber-900">
                  {book.category}
                </span>
                <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-medium text-stone-600">
                  {book.yearTag}
                </span>
              </div>

              <h1 className="mt-3 font-reader-editorial text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
                {book.title}
              </h1>
              <p className="mt-1 text-sm sm:text-base font-medium text-stone-600">
                {book.subtitle}
              </p>
              <p className="mt-1.5 text-xs font-semibold text-stone-500">
                Curated Edition · {book.byline}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-stone-700">
                {book.synopsis}
              </p>
            </div>

            {/* Book Progress Bar */}
            <div className="mt-6 pt-4 border-t border-stone-200/80">
              <div className="flex items-center justify-between text-xs font-semibold text-stone-700">
                <span>
                  Reading Progress: {completedCount} of {book.chapters.length}{" "}
                  chapters completed
                </span>
                <span className="text-amber-800">{pct}%</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-stone-200">
                <div
                  className="h-full rounded-full bg-amber-600 transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Table of Contents */}
        <section className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="font-reader-editorial text-xl font-bold text-stone-900">
                Table of Contents
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Tap any chapter to pick an author narration style, length, and
                generate or load its JSON.
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {book.chapters.map((chapter) => {
              const key = makeChapterKey(book.id, chapter.number);
              const isCompleted = Boolean(state.completedChapters[key]);
              const isSaved = savedChapterKeys.has(key);

              return (
                <div
                  key={chapter.number}
                  className={`group flex items-start sm:items-center gap-3 rounded-2xl border p-4 transition ${
                    isCompleted
                      ? "border-emerald-200 bg-emerald-50/45"
                      : "border-stone-200/90 bg-white/90 hover:border-amber-400/80 hover:shadow-xs"
                  }`}
                >
                  {/* Complete Toggle */}
                  <button
                    onClick={() =>
                      onToggleChapterComplete(book.id, chapter.number)
                    }
                    title={
                      isCompleted
                        ? "Mark chapter unread"
                        : "Mark chapter completed"
                    }
                    className="mt-0.5 sm:mt-0 shrink-0 text-stone-400 hover:text-emerald-600 transition"
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                    ) : (
                      <Circle className="h-6 w-6" />
                    )}
                  </button>

                  {/* Chapter Info */}
                  <button
                    onClick={() => onSelectChapterStudio(chapter)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                        Chapter {chapter.number}
                      </span>
                      {isSaved && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                          <BookMarked className="h-2.5 w-2.5" />
                          Saved
                        </span>
                      )}
                    </div>
                    <h3
                      className={`mt-0.5 font-reader-editorial text-base font-bold leading-snug ${
                        isCompleted
                          ? "text-stone-700"
                          : "text-stone-900 group-hover:text-amber-900"
                      }`}
                    >
                      {chapter.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-stone-500">
                      {chapter.focus}
                    </p>
                  </button>

                  {/* Actions */}
                  <div className="flex shrink-0 items-center gap-2 self-center">
                    {isSaved && (
                      <button
                        onClick={() => onReadSavedChapter(chapter)}
                        className="rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-semibold text-amber-50 hover:bg-stone-800 transition"
                      >
                        Read
                      </button>
                    )}
                    <button
                      onClick={() => onSelectChapterStudio(chapter)}
                      className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-[#f6f1e7] px-3 py-2 text-xs font-semibold text-stone-800 hover:border-amber-500 hover:bg-amber-50 transition"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-amber-700" />
                      <span className="hidden sm:inline">Studio</span>
                      <ChevronRight className="h-3.5 w-3.5 text-stone-400" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
