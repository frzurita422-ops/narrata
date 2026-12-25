# Narrata — Architecture Guide

Narrata is a tablet-first, Kindle-style **Prompt-Driven JSON Studio** built with Next.js (static export), React, TypeScript, and Tailwind CSS. It ships with **1,042 curated, copyright-safe reimagined books**, **20 author narration voice profiles**, a built-in **AI Prompt Generator**, a forgiving **JSON sanitizer**, **IndexedDB offline chapter storage**, and a full **Kindle Reader** with pagination, themes, highlighting, and browser Text-to-Speech.

## Folder Map

- `src/types/narrata.ts` — Core TypeScript contracts for books, chapters, narrator profiles, prompt settings, uploaded chapter JSON blocks, highlights, bookmarks, and reader preferences.
- `src/lib/narrators.ts` — 20 distinct author narration profiles (Yuval Noah Harari, Michio Kaku, Stephen King, J.K. Rowling, Carl Sagan, Richard Feynman, Malcolm Gladwell, etc.), each with an explicit **Topic-Lock guardrail** so the AI adopts only their cadence and storytelling voice without drifting off-topic.
- `src/lib/promptKit.ts` — Builds the complete, copyable/downloadable Generator Prompt hydrated with the selected book, chapter outline, full TOC context, narrator voice, target page count (5–40 Kindle pages), difficulty, pacing, and JSON schema.
- `src/lib/jsonSanitizer.ts` — Forgiving client-side parser that strips markdown code fences, fixes smart quotes and trailing commas, validates blocks, and computes word counts.
- `src/lib/storage.ts` — Hybrid persistence:
  - `localStorage` for lightweight user state (Favorites, Recent History, Completed Chapter checkmarks, Prompt Settings, Reader Preferences, Highlights, Bookmarks, Page Progress).
  - `IndexedDB` for full uploaded chapter JSONs, with 1-click individual delete or Clear All while always preserving Completed checkmarks and Favorites.
- `src/data/flagshipBooks.ts`, `src/data/catalogSeeds.ts`, `src/data/books.ts` — Deterministic catalog of **1,042 unique books** across 16 categories, each with an 8–10 chapter Table of Contents and zero-image typographic cover styling.
- `src/data/sampleChapter.ts` — Built-in demo chapter (*Salt: The Volume Knob of Flavor* in Michio Kaku's voice) so you can test the Kindle reader immediately.
- `src/components/BookCover.tsx` — Zero-image typographic book covers in 6 editorial layouts with spine shadow and progress bars.
- `src/components/LibraryView.tsx` — Kindle library shelf with instant search, 16 category filters, Favorites, Recent History, Saved Chapters storage manager, and Highlights gallery with Markdown export.
- `src/components/BookDetailView.tsx` — Book detail page with Table of Contents, chapter completion toggles, and saved-chapter indicators.
- `src/components/ChapterStudio.tsx` — Narrator & settings studio (auto-saved), Copy/Download/Preview Prompt controls, and JSON paste/drop uploader.
- `src/components/KindleReader.tsx` — Tablet Kindle reader with swipe/tap pagination, continuous scroll mode, 4 themes (Paper, Sepia, Slate, OLED), typography controls, tap-to-highlight & margin notes, bookmarks, and Web Speech API Text-to-Speech with auto-page-turn.
- `public/manifest.webmanifest`, `public/sw.js`, `public/icons/` — Full Android/tablet PWA configuration for standalone home-screen installation without a Chrome badge.
