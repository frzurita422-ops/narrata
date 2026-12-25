"use client";

import React from "react";
import { Download, Settings, X } from "lucide-react";
import {
  AppSettings,
  BookItem,
  CefrLevel,
  PromptSettings,
  ReaderSettings,
  ReaderTheme,
} from "@/types/narrata";
import { TOP_LANGUAGES } from "@/lib/promptKit";
import { BOOK_CATALOG } from "@/data/books";
import { CAREER_PATHS } from "@/data/careerPaths";

interface AppSettingsModalProps {
  appSettings: AppSettings;
  readerSettings: ReaderSettings;
  promptSettings: PromptSettings;
  customBooks: BookItem[];
  savedChaptersCount: number;
  onUpdateAppSettings: (next: AppSettings) => void;
  onUpdateReaderSettings: (next: ReaderSettings) => void;
  onUpdatePromptSettings: (next: PromptSettings) => void;
  onClose: () => void;
}

export function AppSettingsModal({
  appSettings,
  readerSettings,
  promptSettings,
  customBooks,
  savedChaptersCount,
  onUpdateAppSettings,
  onUpdateReaderSettings,
  onUpdatePromptSettings,
  onClose,
}: AppSettingsModalProps) {
  const handleDownloadCatalog = () => {
    const allBooks = [...customBooks, ...BOOK_CATALOG];
    const payload = {
      exportedAt: new Date().toISOString(),
      app: "Narrata — Personal Kindle Studio",
      totalBooks: allBooks.length,
      totalCareerPaths: CAREER_PATHS.length,
      careerPaths: CAREER_PATHS,
      books: allBooks.map((b) => ({
        id: b.id,
        title: b.title,
        subtitle: b.subtitle,
        byline: b.byline,
        category: b.category,
        yearTag: b.yearTag,
        synopsis: b.synopsis,
        tags: b.tags,
        chapterCount: b.chapters.length,
        chapters: b.chapters,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `narrata-full-catalog-${allBooks.length}-books.json`;
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-3 sm:p-5 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-stone-200 bg-[#faf6ee] p-5 sm:p-6 text-stone-900 shadow-2xl"
      >
        <div className="flex items-center justify-between pb-3 border-b border-stone-200">
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-amber-700" />
            <h2 className="font-reader-editorial text-xl font-bold">
              General App Settings
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-stone-400 hover:bg-stone-200 hover:text-stone-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* App Interface Font Size */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-2">
              App Interface Font Size
            </label>
            <div className="grid grid-cols-4 gap-2">
              {([14, 16, 18, 20] as const).map((sz) => (
                <button
                  key={sz}
                  onClick={() =>
                    onUpdateAppSettings({ ...appSettings, uiFontSize: sz })
                  }
                  className={`rounded-xl py-2 text-xs font-semibold transition ${
                    appSettings.uiFontSize === sz
                      ? "bg-stone-900 text-amber-50"
                      : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-100"
                  }`}
                >
                  {sz}px
                </button>
              ))}
            </div>
          </div>

          {/* Default Reader Font Size & Theme */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-bold uppercase tracking-wider text-stone-600">
                  Reader Text Size
                </span>
                <span className="font-bold text-amber-800">
                  {readerSettings.fontSize}px
                </span>
              </div>
              <input
                type="range"
                min={14}
                max={26}
                step={1}
                value={readerSettings.fontSize}
                onChange={(e) =>
                  onUpdateReaderSettings({
                    ...readerSettings,
                    fontSize: Number(e.target.value),
                  })
                }
                className="w-full accent-amber-700"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                Default Reader Theme
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {(["paper", "sepia", "slate", "oled"] as ReaderTheme[]).map(
                  (t) => (
                    <button
                      key={t}
                      onClick={() =>
                        onUpdateReaderSettings({ ...readerSettings, theme: t })
                      }
                      className={`rounded-lg py-1.5 text-[11px] font-semibold capitalize transition ${
                        readerSettings.theme === t
                          ? "bg-amber-700 text-white"
                          : "border border-stone-200 bg-white text-stone-700"
                      }`}
                    >
                      {t}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>

          {/* Default Base & Reading Languages + Default CEFR */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                Base / Native Language
              </label>
              <select
                value={promptSettings.nativeLanguage || "English"}
                onChange={(e) =>
                  onUpdatePromptSettings({
                    ...promptSettings,
                    nativeLanguage: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-800 focus:border-amber-600 focus:outline-none"
              >
                {TOP_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                Default Reading Language
              </label>
              <select
                value={promptSettings.language}
                onChange={(e) =>
                  onUpdatePromptSettings({
                    ...promptSettings,
                    language: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-800 focus:border-amber-600 focus:outline-none"
              >
                {TOP_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
              Default Reading Level (CEFR A0–C2)
            </label>
            <div className="grid grid-cols-7 gap-1.5">
              {(["A0", "A1", "A2", "B1", "B2", "C1", "C2"] as CefrLevel[]).map(
                (lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() =>
                      onUpdatePromptSettings({
                        ...promptSettings,
                        cefrLevel: lvl,
                      })
                    }
                    className={`rounded-lg py-1.5 text-xs font-bold transition ${
                      (promptSettings.cefrLevel || "C1") === lvl
                        ? "bg-amber-700 text-white"
                        : "border border-stone-200 bg-white text-stone-700"
                    }`}
                  >
                    {lvl}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-2.5 rounded-2xl border border-stone-200 bg-white p-4">
            <label className="flex items-center justify-between gap-3 text-xs font-medium text-stone-700 cursor-pointer">
              <span>Randomize Homepage Book Recommendations</span>
              <input
                type="checkbox"
                checked={appSettings.shuffleRecommendations}
                onChange={(e) =>
                  onUpdateAppSettings({
                    ...appSettings,
                    shuffleRecommendations: e.target.checked,
                  })
                }
                className="h-4 w-4 rounded accent-amber-700"
              />
            </label>

            <label className="flex items-center justify-between gap-3 text-xs font-medium text-stone-700 cursor-pointer">
              <span>Compact Library Shelf (more covers per row)</span>
              <input
                type="checkbox"
                checked={appSettings.compactShelf}
                onChange={(e) =>
                  onUpdateAppSettings({
                    ...appSettings,
                    compactShelf: e.target.checked,
                  })
                }
                className="h-4 w-4 rounded accent-amber-700"
              />
            </label>

            <label className="flex items-center justify-between gap-3 text-xs font-medium text-stone-700 cursor-pointer">
              <span>Enable LaTeX Math & Proofs in Prompts by default</span>
              <input
                type="checkbox"
                checked={promptSettings.includeMathLatex}
                onChange={(e) =>
                  onUpdatePromptSettings({
                    ...promptSettings,
                    includeMathLatex: e.target.checked,
                  })
                }
                className="h-4 w-4 rounded accent-amber-700"
              />
            </label>

            <label className="flex items-center justify-between gap-3 text-xs font-medium text-stone-700 cursor-pointer">
              <span>Prefer Continuous Scroll Mode in Kindle Reader</span>
              <input
                type="checkbox"
                checked={readerSettings.layout === "scroll"}
                onChange={(e) =>
                  onUpdateReaderSettings({
                    ...readerSettings,
                    layout: e.target.checked ? "scroll" : "paginated",
                  })
                }
                className="h-4 w-4 rounded accent-amber-700"
              />
            </label>
          </div>

          {/* Download Full Catalog */}
          <div className="rounded-2xl border border-stone-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-stone-900">
                  Export Full Library Catalog
                </p>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  Download all {(BOOK_CATALOG.length + customBooks.length).toLocaleString()} books, Tables of Contents, and {CAREER_PATHS.length} Career Paths as a single JSON file.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadCatalog}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-800 active:scale-[0.98] transition"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download Catalog (.json)</span>
              </button>
            </div>
          </div>

          {/* Device Stats */}
          <div className="rounded-2xl bg-stone-200/60 px-4 py-3 text-xs text-stone-600 flex items-center justify-between">
            <span>Custom Books Created: <strong>{customBooks.length}</strong></span>
            <span>Offline Chapters Saved: <strong>{savedChaptersCount}</strong></span>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-xl bg-stone-900 px-5 py-2.5 text-xs font-semibold text-amber-50 hover:bg-stone-800 transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
