"use client";

import React, { useState } from "react";
import { BookPlus, Sparkles, X } from "lucide-react";
import { ALL_CATEGORIES } from "@/data/books";
import {
  BookCategory,
  BookChapterOutline,
  BookItem,
  CoverStyle,
} from "@/types/narrata";

interface CreateBookModalProps {
  onClose: () => void;
  onCreateBook: (book: BookItem) => void;
}

const PALETTE_PRESETS: Array<{ name: string; colors: [string, string, string] }> = [
  { name: "Midnight Blue", colors: ["#0c192c", "#38bdf8", "#e0f2fe"] },
  { name: "Crimson Gold", colors: ["#450a0a", "#f59e0b", "#fef3c7"] },
  { name: "Forest Sage", colors: ["#14532d", "#86efac", "#f0fdf4"] },
  { name: "Royal Plum", colors: ["#3b0764", "#f472b6", "#fdf4ff"] },
  { name: "Espresso Paper", colors: ["#292524", "#d6d3d1", "#fafaf9"] },
  { name: "Amber Clay", colors: ["#7c2d12", "#fbbf24", "#fffbeb"] },
  { name: "Emerald Teal", colors: ["#064e3b", "#34d399", "#ecfdf5"] },
  { name: "Obsidian Rose", colors: ["#18181b", "#fb7185", "#fafafa"] },
];

const COVER_STYLES: CoverStyle[] = [
  "classic-band",
  "minimal-editorial",
  "spine-accent",
  "arch-frame",
  "bold-block",
  "ruled-ledger",
];

export function CreateBookModal({
  onClose,
  onCreateBook,
}: CreateBookModalProps) {
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [byline, setByline] = useState("Personal Custom Edition");
  const [category, setCategory] = useState<BookCategory>("Science & Physics");
  const [synopsis, setSynopsis] = useState("");
  const [paletteIdx, setPaletteIdx] = useState(0);
  const [coverStyle, setCoverStyle] = useState<CoverStyle>("classic-band");
  const [chaptersText, setChaptersText] = useState(
    "Foundations and Core Ideas\nFirst Principles in Action\nKey Mechanisms and Patterns\nReal-World Case Studies\nCommon Misconceptions\nAdvanced Synthesis\nOpen Questions and Frontiers\nPractical Mastery"
  );
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError("Please enter a book title.");
      return;
    }

    const lines = chaptersText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) {
      setError("Add at least one chapter title (one per line).");
      return;
    }

    const chapters: BookChapterOutline[] = lines.map((line, idx) => {
      const [chTitle, ...rest] = line.split("|");
      const cleanCh = chTitle.replace(/^\d+[.)]\s*/, "").trim();
      const focus =
        rest.join("|").trim() ||
        `Deep exploration of "${cleanCh}" within ${cleanTitle}.`;
      return {
        number: idx + 1,
        title: cleanCh,
        focus,
      };
    });

    const slug = cleanTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    const newBook: BookItem = {
      id: `custom-${slug || "book"}-${Date.now()}`,
      title: cleanTitle,
      subtitle:
        subtitle.trim() || `Custom Narrata Book on ${category}`,
      byline: byline.trim() || "Personal Custom Edition",
      category,
      yearTag: "Custom Title",
      coverPalette: PALETTE_PRESETS[paletteIdx].colors,
      coverStyle,
      synopsis:
        synopsis.trim() ||
        `A custom book created in Narrata covering ${cleanTitle} across ${chapters.length} chapters.`,
      tags: ["custom", category.toLowerCase().split(" ")[0]],
      chapters,
    };

    onCreateBook(newBook);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-3 sm:p-5 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-stone-200 bg-[#faf6ee] p-5 sm:p-6 text-stone-900 shadow-2xl"
      >
        <div className="flex items-center justify-between pb-3 border-b border-stone-200">
          <div className="flex items-center gap-2">
            <BookPlus className="h-5 w-5 text-amber-700" />
            <h2 className="font-reader-editorial text-xl font-bold">
              Create Your Own Book
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-stone-400 hover:bg-stone-200 hover:text-stone-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                Book Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setError(null);
                }}
                placeholder="e.g. Modern Stochastic Calculus"
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-stone-900 focus:border-amber-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as BookCategory)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-stone-900 focus:border-amber-600 focus:outline-none"
              >
                {ALL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                Subtitle
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Optional subtitle or scope"
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-stone-900 focus:border-amber-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                Edition / Author Byline
              </label>
              <input
                type="text"
                value={byline}
                onChange={(e) => setByline(e.target.value)}
                placeholder="Personal Custom Edition"
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-stone-900 focus:border-amber-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
              Synopsis / Focus Notes (Fed Into AI Prompts)
            </label>
            <textarea
              value={synopsis}
              onChange={(e) => setSynopsis(e.target.value)}
              rows={2}
              placeholder="Describe what this book is about so the AI stays tightly focused..."
              className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-stone-900 focus:border-amber-600 focus:outline-none"
            />
          </div>

          {/* Cover Color & Style */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                Cover Color
              </label>
              <div className="flex flex-wrap gap-2">
                {PALETTE_PRESETS.map((p, idx) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => setPaletteIdx(idx)}
                    title={p.name}
                    className={`h-8 w-8 rounded-lg border-2 transition ${
                      paletteIdx === idx
                        ? "border-amber-500 scale-110 shadow-sm"
                        : "border-transparent opacity-80 hover:opacity-100"
                    }`}
                    style={{
                      background: `linear-gradient(135deg, ${p.colors[0]} 65%, ${p.colors[1]} 65%)`,
                    }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                Cover Layout
              </label>
              <select
                value={coverStyle}
                onChange={(e) => setCoverStyle(e.target.value as CoverStyle)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-800 focus:border-amber-600 focus:outline-none"
              >
                {COVER_STYLES.map((st) => (
                  <option key={st} value={st}>
                    {st.replace("-", " ")}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Table of Contents Input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
              Table of Contents (One Chapter Per Line)
            </label>
            <p className="text-[11px] text-stone-500 mb-1.5">
              Tip: Optionally add <code>| focus notes</code> after any chapter
              title (e.g. <code>Metric Spaces | Open sets, compactness, and Heine-Borel</code>).
            </p>
            <textarea
              value={chaptersText}
              onChange={(e) => {
                setChaptersText(e.target.value);
                setError(null);
              }}
              rows={6}
              className="w-full rounded-xl border border-stone-300 bg-white p-3 font-mono text-xs text-stone-800 focus:border-amber-600 focus:outline-none"
            />
          </div>

          {error && (
            <p className="text-xs font-semibold text-rose-700">{error}</p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-5 py-2.5 text-xs font-semibold text-amber-50 hover:bg-stone-800 transition"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>Create Book & Open TOC</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
