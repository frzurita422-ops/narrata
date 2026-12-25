"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { BOOK_BY_ID } from "@/data/books";
import { SAMPLE_CHAPTER } from "@/data/sampleChapter";
import {
  AppSettings,
  BookChapterOutline,
  BookItem,
  ChapterContent,
  HighlightColor,
  PromptSettings,
  ReaderSettings,
  UserLibraryState,
} from "@/types/narrata";
import {
  clearAllChaptersFromDb,
  DEFAULT_LIBRARY_STATE,
  deleteChapterFromDb,
  listSavedChapterMeta,
  loadChapterFromDb,
  loadLibraryState,
  makeChapterKey,
  saveChapterToDb,
  saveLibraryState,
} from "@/lib/storage";
import { LibraryView, SavedChapterSummary } from "@/components/LibraryView";
import { BookDetailView } from "@/components/BookDetailView";
import { ChapterStudio } from "@/components/ChapterStudio";
import { KindleReader } from "@/components/KindleReader";
import { CreateBookModal } from "@/components/CreateBookModal";
import { AppSettingsModal } from "@/components/AppSettingsModal";

type AppRoute =
  | { view: "library" }
  | { view: "book"; bookId: string }
  | { view: "studio"; bookId: string; chapterNumber: number }
  | {
      view: "reader";
      bookId: string;
      chapterNumber: number;
      chapter: ChapterContent;
      returnTo: "library" | "book" | "studio";
    };

export default function NarrataApp() {
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<UserLibraryState>(DEFAULT_LIBRARY_STATE);
  const [savedChapters, setSavedChapters] = useState<SavedChapterSummary[]>([]);
  const [route, setRoute] = useState<AppRoute>({ view: "library" });
  const [showCreateBook, setShowCreateBook] = useState(false);
  const [showAppSettings, setShowAppSettings] = useState(false);

  const bookLookup = useMemo(() => {
    const map: Record<string, BookItem> = { ...BOOK_BY_ID };
    for (const cb of state.customBooks) {
      map[cb.id] = cb;
    }
    return map;
  }, [state.customBooks]);

  // Apply App UI font size cleanly to document root
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.style.fontSize = `${state.appSettings.uiFontSize}px`;
    }
  }, [state.appSettings.uiFontSize]);

  // Hydrate client state + IndexedDB metadata + register Service Worker
  useEffect(() => {
    setState(loadLibraryState());
    listSavedChapterMeta().then(setSavedChapters);
    setHydrated(true);

    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Ignore SW registration issues in dev
      });
    }
  }, []);

  // Persist localStorage whenever state updates after hydration
  useEffect(() => {
    if (!hydrated) return;
    saveLibraryState(state);
  }, [state, hydrated]);

  const savedChapterKeys = useMemo(
    () => new Set(savedChapters.map((c) => c.key)),
    [savedChapters]
  );

  const refreshSavedMeta = useCallback(async () => {
    const meta = await listSavedChapterMeta();
    setSavedChapters(meta);
  }, []);

  const recordBookOpen = useCallback(
    (bookId: string, chapterNumber?: number) => {
      setState((prev) => {
        const filtered = prev.history.filter((h) => h.bookId !== bookId);
        return {
          ...prev,
          history: [
            {
              bookId,
              lastOpenedAt: Date.now(),
              lastChapterNumber: chapterNumber,
            },
            ...filtered,
          ].slice(0, 60),
        };
      });
    },
    []
  );

  const handleSelectBook = useCallback(
    (book: BookItem) => {
      recordBookOpen(book.id);
      setRoute({ view: "book", bookId: book.id });
      window.scrollTo({ top: 0 });
    },
    [recordBookOpen]
  );

  const handleToggleFavorite = useCallback((bookId: string) => {
    setState((prev) => {
      const exists = prev.favorites.includes(bookId);
      return {
        ...prev,
        favorites: exists
          ? prev.favorites.filter((id) => id !== bookId)
          : [bookId, ...prev.favorites],
      };
    });
  }, []);

  const handleToggleChapterComplete = useCallback(
    (bookId: string, chapterNumber: number) => {
      const key = makeChapterKey(bookId, chapterNumber);
      setState((prev) => {
        const next = { ...prev.completedChapters };
        if (next[key]) delete next[key];
        else next[key] = Date.now();
        return { ...prev, completedChapters: next };
      });
    },
    []
  );

  const handleToggleBookComplete = useCallback((bookId: string) => {
    setState((prev) => {
      const next = { ...prev.completedBooks };
      if (next[bookId]) delete next[bookId];
      else next[bookId] = Date.now();
      return { ...prev, completedBooks: next };
    });
  }, []);

  const handleCreateCustomBook = useCallback(
    (book: BookItem) => {
      setState((prev) => ({
        ...prev,
        customBooks: [book, ...prev.customBooks],
      }));
      recordBookOpen(book.id);
      setRoute({ view: "book", bookId: book.id });
      window.scrollTo({ top: 0 });
    },
    [recordBookOpen]
  );

  const handleDeleteCustomBook = useCallback((bookId: string) => {
    setState((prev) => ({
      ...prev,
      customBooks: prev.customBooks.filter((b) => b.id !== bookId),
      favorites: prev.favorites.filter((id) => id !== bookId),
      history: prev.history.filter((h) => h.bookId !== bookId),
    }));
  }, []);

  const handleUpdateAppSettings = useCallback((next: AppSettings) => {
    setState((prev) => ({ ...prev, appSettings: next }));
  }, []);

  const handleUpdatePromptSettings = useCallback((next: PromptSettings) => {
    setState((prev) => ({ ...prev, promptSettings: next }));
  }, []);

  const handleUpdateReaderSettings = useCallback((next: ReaderSettings) => {
    setState((prev) => ({ ...prev, readerSettings: next }));
  }, []);

  const handleOpenSavedChapter = useCallback(
    async (
      bookId: string,
      chapterNumber: number,
      returnTo: "library" | "book" | "studio" = "library"
    ) => {
      const record = await loadChapterFromDb(bookId, chapterNumber);
      if (!record) return;
      recordBookOpen(bookId, chapterNumber);
      setRoute({
        view: "reader",
        bookId,
        chapterNumber,
        chapter: record.content,
        returnTo,
      });
      window.scrollTo({ top: 0 });
    },
    [recordBookOpen]
  );

  const handleLaunchChapterFromStudio = useCallback(
    async (
      bookId: string,
      chapterNumber: number,
      content: ChapterContent,
      saveToDevice: boolean
    ) => {
      if (saveToDevice) {
        await saveChapterToDb(bookId, chapterNumber, content);
        await refreshSavedMeta();
      }
      recordBookOpen(bookId, chapterNumber);
      setRoute({
        view: "reader",
        bookId,
        chapterNumber,
        chapter: content,
        returnTo: "book",
      });
      window.scrollTo({ top: 0 });
    },
    [recordBookOpen, refreshSavedMeta]
  );

  const handleDeleteSavedChapter = useCallback(
    async (key: string) => {
      await deleteChapterFromDb(key);
      await refreshSavedMeta();
    },
    [refreshSavedMeta]
  );

  const handleClearAllSavedChapters = useCallback(async () => {
    await clearAllChaptersFromDb();
    await refreshSavedMeta();
  }, [refreshSavedMeta]);

  const handleOpenDemoChapter = useCallback(() => {
    const bookId = SAMPLE_CHAPTER.bookId ?? "book-salt-flame-acid";
    recordBookOpen(bookId, SAMPLE_CHAPTER.chapterNumber);
    setRoute({
      view: "reader",
      bookId,
      chapterNumber: SAMPLE_CHAPTER.chapterNumber,
      chapter: SAMPLE_CHAPTER,
      returnTo: "library",
    });
    window.scrollTo({ top: 0 });
  }, [recordBookOpen]);

  const handleToggleBookmark = useCallback(
    (chapterKey: string, pageIndex: number) => {
      setState((prev) => {
        const list = prev.bookmarks[chapterKey] ?? [];
        const exists = list.includes(pageIndex);
        const nextList = exists
          ? list.filter((p) => p !== pageIndex)
          : [...list, pageIndex].sort((a, b) => a - b);
        return {
          ...prev,
          bookmarks: { ...prev.bookmarks, [chapterKey]: nextList },
        };
      });
    },
    []
  );

  const handleAddHighlight = useCallback(
    (
      chapterKey: string,
      bookTitle: string,
      chapterTitle: string,
      blockId: string,
      excerpt: string,
      color: HighlightColor,
      note?: string
    ) => {
      setState((prev) => {
        const cleanExcerpt = excerpt.trim();
        const withoutSame = prev.highlights.filter(
          (h) =>
            !(
              h.chapterKey === chapterKey &&
              h.blockId === blockId &&
              h.excerpt.trim().toLowerCase() === cleanExcerpt.toLowerCase()
            )
        );
        return {
          ...prev,
          highlights: [
            {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              chapterKey,
              bookTitle,
              chapterTitle,
              blockId,
              excerpt: cleanExcerpt,
              note,
              color,
              createdAt: Date.now(),
            },
            ...withoutSame,
          ],
        };
      });
    },
    []
  );

  const handleDeleteHighlight = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      highlights: prev.highlights.filter((h) => h.id !== id),
    }));
  }, []);

  const handleUpdateProgress = useCallback(
    (chapterKey: string, pageIndex: number, totalPages: number) => {
      setState((prev) => {
        const existing = prev.progress[chapterKey];
        if (
          existing &&
          existing.pageIndex === pageIndex &&
          existing.totalPages === totalPages
        ) {
          return prev;
        }
        return {
          ...prev,
          progress: {
            ...prev.progress,
            [chapterKey]: {
              chapterKey,
              pageIndex,
              totalPages,
              updatedAt: Date.now(),
            },
          },
        };
      });
    },
    []
  );

  // ---------- Render Active Route ----------

  if (route.view === "reader") {
    const chapterKey = makeChapterKey(route.bookId, route.chapterNumber);
    const savedProgress = state.progress[chapterKey];
    return (
      <KindleReader
        chapter={route.chapter}
        chapterKey={chapterKey}
        settings={state.readerSettings}
        isCompleted={Boolean(state.completedChapters[chapterKey])}
        bookmarks={state.bookmarks[chapterKey] ?? []}
        highlights={state.highlights}
        initialPageIndex={savedProgress?.pageIndex ?? 0}
        onExit={() => {
          if (route.returnTo === "book" && bookLookup[route.bookId]) {
            setRoute({ view: "book", bookId: route.bookId });
          } else if (route.returnTo === "studio" && bookLookup[route.bookId]) {
            setRoute({
              view: "studio",
              bookId: route.bookId,
              chapterNumber: route.chapterNumber,
            });
          } else {
            setRoute({ view: "library" });
          }
          window.scrollTo({ top: 0 });
        }}
        onUpdateSettings={handleUpdateReaderSettings}
        onToggleComplete={() =>
          handleToggleChapterComplete(route.bookId, route.chapterNumber)
        }
        onToggleBookmark={(pIdx) => handleToggleBookmark(chapterKey, pIdx)}
        onAddHighlight={(blockId, excerpt, color, note) =>
          handleAddHighlight(
            chapterKey,
            route.chapter.bookTitle,
            route.chapter.chapterTitle,
            blockId,
            excerpt,
            color,
            note
          )
        }
        onDeleteHighlight={handleDeleteHighlight}
        onUpdateProgress={(pIdx, total) =>
          handleUpdateProgress(chapterKey, pIdx, total)
        }
      />
    );
  }

  if (route.view === "studio") {
    const book = bookLookup[route.bookId];
    const chapter = book?.chapters.find(
      (c) => c.number === route.chapterNumber
    );
    if (book && chapter) {
      const key = makeChapterKey(book.id, chapter.number);
      return (
        <ChapterStudio
          book={book}
          chapter={chapter}
          settings={state.promptSettings}
          hasSavedChapter={savedChapterKeys.has(key)}
          isCompleted={Boolean(state.completedChapters[key])}
          onBack={() => {
            setRoute({ view: "book", bookId: book.id });
            window.scrollTo({ top: 0 });
          }}
          onUpdateSettings={handleUpdatePromptSettings}
          onReadSavedChapter={() =>
            handleOpenSavedChapter(book.id, chapter.number, "studio")
          }
          onLaunchChapter={(content, saveToDevice) =>
            handleLaunchChapterFromStudio(
              book.id,
              chapter.number,
              content,
              saveToDevice
            )
          }
        />
      );
    }
  }

  if (route.view === "book") {
    const book = bookLookup[route.bookId];
    if (book) {
      return (
        <BookDetailView
          book={book}
          state={state}
          savedChapterKeys={savedChapterKeys}
          onBack={() => {
            setRoute({ view: "library" });
            window.scrollTo({ top: 0 });
          }}
          onToggleFavorite={handleToggleFavorite}
          onToggleChapterComplete={handleToggleChapterComplete}
          onSelectChapterStudio={(ch: BookChapterOutline) => {
            setRoute({
              view: "studio",
              bookId: book.id,
              chapterNumber: ch.number,
            });
            window.scrollTo({ top: 0 });
          }}
          onReadSavedChapter={(ch: BookChapterOutline) =>
            handleOpenSavedChapter(book.id, ch.number, "book")
          }
        />
      );
    }
  }

  return (
    <>
      <LibraryView
        state={state}
        savedChapters={savedChapters}
        onSelectBook={handleSelectBook}
        onToggleFavorite={handleToggleFavorite}
        onToggleBookComplete={handleToggleBookComplete}
        onToggleShuffleRecommendations={() =>
          setState((prev) => ({
            ...prev,
            appSettings: {
              ...prev.appSettings,
              shuffleRecommendations: !prev.appSettings.shuffleRecommendations,
            },
          }))
        }
        onDeleteCustomBook={handleDeleteCustomBook}
        onOpenCreateBook={() => setShowCreateBook(true)}
        onOpenAppSettings={() => setShowAppSettings(true)}
        onOpenSavedChapter={(bookId, chNum) =>
          handleOpenSavedChapter(bookId, chNum, "library")
        }
        onDeleteSavedChapter={handleDeleteSavedChapter}
        onClearAllSavedChapters={handleClearAllSavedChapters}
        onDeleteHighlight={handleDeleteHighlight}
        onOpenDemoChapter={handleOpenDemoChapter}
      />

      {showCreateBook && (
        <CreateBookModal
          onClose={() => setShowCreateBook(false)}
          onCreateBook={handleCreateCustomBook}
        />
      )}

      {showAppSettings && (
        <AppSettingsModal
          appSettings={state.appSettings}
          readerSettings={state.readerSettings}
          promptSettings={state.promptSettings}
          customBooks={state.customBooks}
          savedChaptersCount={savedChapters.length}
          onUpdateAppSettings={handleUpdateAppSettings}
          onUpdateReaderSettings={handleUpdateReaderSettings}
          onUpdatePromptSettings={handleUpdatePromptSettings}
          onClose={() => setShowAppSettings(false)}
        />
      )}
    </>
  );
}
