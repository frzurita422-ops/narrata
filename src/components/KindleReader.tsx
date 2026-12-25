"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  Download,
  Highlighter,
  Pause,
  Play,
  SlidersHorizontal,
  Square,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import {
  ChapterBlock,
  ChapterContent,
  ChapterHighlight,
  HighlightColor,
  ReaderFont,
  ReaderSettings,
  ReaderTheme,
} from "@/types/narrata";
import { countChapterWords } from "@/lib/jsonSanitizer";
import { exportHighlightsMarkdown } from "@/lib/storage";
import { DisplayMathBlock, MathText } from "./MathText";

interface KindleReaderProps {
  chapter: ChapterContent;
  chapterKey: string;
  settings: ReaderSettings;
  isCompleted: boolean;
  bookmarks: number[];
  highlights: ChapterHighlight[];
  initialPageIndex?: number;
  onExit: () => void;
  onUpdateSettings: (next: ReaderSettings) => void;
  onToggleComplete: () => void;
  onToggleBookmark: (pageIndex: number) => void;
  onAddHighlight: (
    blockId: string,
    excerpt: string,
    color: HighlightColor,
    note?: string
  ) => void;
  onDeleteHighlight: (id: string) => void;
  onUpdateProgress: (pageIndex: number, totalPages: number) => void;
}

const THEME_STYLES: Record<
  ReaderTheme,
  {
    bg: string;
    surface: string;
    text: string;
    muted: string;
    border: string;
    accent: string;
  }
> = {
  paper: {
    bg: "bg-[#fcfbf7]",
    surface: "bg-white",
    text: "text-stone-900",
    muted: "text-stone-500",
    border: "border-stone-200",
    accent: "text-amber-800",
  },
  sepia: {
    bg: "bg-[#f4ecd8]",
    surface: "bg-[#faf4e6]",
    text: "text-[#2c2219]",
    muted: "text-[#786552]",
    border: "border-[#e2d4b7]",
    accent: "text-[#8c4a1c]",
  },
  slate: {
    bg: "bg-[#1b222c]",
    surface: "bg-[#232c38]",
    text: "text-[#e5e9f0]",
    muted: "text-[#9aa5b4]",
    border: "border-[#323e4f]",
    accent: "text-amber-300",
  },
  oled: {
    bg: "bg-[#09090b]",
    surface: "bg-[#141417]",
    text: "text-[#e4e4e7]",
    muted: "text-[#8e8e98]",
    border: "border-[#27272a]",
    accent: "text-amber-400",
  },
};

const FONT_CLASS: Record<ReaderFont, string> = {
  serif: "font-reader-serif",
  editorial: "font-reader-editorial",
  sans: "font-reader-sans",
  mono: "font-reader-mono",
};

const MARGIN_CLASS = {
  compact: "max-w-3xl px-4 sm:px-6",
  comfortable: "max-w-2xl px-6 sm:px-10",
  wide: "max-w-xl px-7 sm:px-12",
};

function blockWordWeight(block: ChapterBlock): number {
  if (block.type === "scene_break") return 18;
  if (block.type === "heading") return 30;
  if (block.type === "math") return 45;
  if (block.type === "code") {
    const lines = (block.code ?? block.text ?? "").split("\n").length;
    return Math.max(45, lines * 12);
  }
  let words = 0;
  if (block.text) words += block.text.split(/\s+/).filter(Boolean).length;
  if (block.title) words += block.title.split(/\s+/).filter(Boolean).length;
  if (block.items) {
    words += block.items.join(" ").split(/\s+/).filter(Boolean).length + 20;
  }
  return Math.max(15, words);
}

function paginateBlocks(
  blocks: ChapterBlock[],
  fontSize: number
): ChapterBlock[][] {
  // Larger fonts fit fewer words per tablet page
  const wordsPerPage = Math.max(130, Math.round(280 - (fontSize - 17) * 14));
  const pages: ChapterBlock[][] = [];
  let current: ChapterBlock[] = [];
  let weight = 0;

  for (const block of blocks) {
    const w = blockWordWeight(block);
    // Avoid stranding a heading alone at the bottom of a page
    if (
      current.length > 0 &&
      (weight + w > wordsPerPage ||
        (block.type === "heading" && weight > wordsPerPage * 0.72))
    ) {
      pages.push(current);
      current = [block];
      weight = w;
    } else {
      current.push(block);
      weight += w;
    }
  }
  if (current.length > 0) pages.push(current);
  return pages.length > 0 ? pages : [[]];
}

function blockToSpeechText(block: ChapterBlock): string {
  if (block.type === "scene_break") return "";
  if (block.type === "math") return block.label ? `Equation ${block.label}.` : "Displayed mathematical equation.";
  if (block.type === "code") {
    return `${block.title ? `${block.title}. ` : ""}${block.caption ?? "Code example."}`;
  }
  if (block.type === "list") {
    const head = block.title ? `${block.title}. ` : "";
    return head + (block.items ?? []).join(". ");
  }
  if (block.type === "dialogue" && block.speaker) {
    return `${block.speaker} says: ${block.text ?? ""}`;
  }
  if ((block.type === "callout" || block.type === "theorem" || block.type === "proof") && block.title) {
    return `${block.title}. ${block.text ?? ""}`;
  }
  return block.text ?? "";
}

export function KindleReader({
  chapter,
  chapterKey,
  settings,
  isCompleted,
  bookmarks,
  highlights,
  initialPageIndex = 0,
  onExit,
  onUpdateSettings,
  onToggleComplete,
  onToggleBookmark,
  onAddHighlight,
  onDeleteHighlight,
  onUpdateProgress,
}: KindleReaderProps) {
  const theme = THEME_STYLES[settings.theme];
  const pages = useMemo(
    () => paginateBlocks(chapter.blocks, settings.fontSize),
    [chapter.blocks, settings.fontSize]
  );

  const [pageIndex, setPageIndex] = useState(() =>
    Math.min(Math.max(0, initialPageIndex), Math.max(0, pages.length - 1))
  );
  const [showAppearance, setShowAppearance] = useState(false);
  const [showDrawer, setShowDrawer] = useState(false);
  const [showTtsBar, setShowTtsBar] = useState(false);

  // Exact-phrase selection & highlight composer state
  const [liveSelection, setLiveSelection] = useState<{
    blockId: string;
    excerpt: string;
  } | null>(null);
  const [editingHighlight, setEditingHighlight] = useState<{
    existingId?: string;
    blockId: string;
    excerpt: string;
  } | null>(null);
  const [highlightColor, setHighlightColor] = useState<HighlightColor>("amber");
  const [highlightNote, setHighlightNote] = useState("");
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);

  // Text-to-Speech state
  const [ttsStatus, setTtsStatus] = useState<"idle" | "playing" | "paused">(
    "idle"
  );
  const [speakingBlockId, setSpeakingBlockId] = useState<string | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const ttsQueueRef = useRef<{ block: ChapterBlock; pageIdx: number }[]>([]);
  const ttsPointerRef = useRef<number>(0);
  const ttsActiveRef = useRef<boolean>(false);

  // Touch swipe tracking for tablet
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const safePageIndex = Math.min(pageIndex, Math.max(0, pages.length - 1));
  const totalWords = useMemo(() => countChapterWords(chapter), [chapter]);
  const pctRead =
    pages.length > 0 ? Math.round(((safePageIndex + 1) / pages.length) * 100) : 100;
  const minsRemaining = Math.max(
    1,
    Math.round(
      ((totalWords * (1 - safePageIndex / Math.max(1, pages.length))) / 230)
    )
  );

  const chapterHighlights = useMemo(
    () => highlights.filter((h) => h.chapterKey === chapterKey),
    [highlights, chapterKey]
  );

  const highlightsByBlockId = useMemo(() => {
    const map: Record<string, ChapterHighlight[]> = {};
    for (const h of chapterHighlights) {
      if (!map[h.blockId]) map[h.blockId] = [];
      map[h.blockId].push(h);
    }
    return map;
  }, [chapterHighlights]);

  const isDarkTheme = settings.theme === "slate" || settings.theme === "oled";

  // Detect exact text selection inside any chapter block (works on tablet touch & desktop mouse)
  useEffect(() => {
    const checkSelection = () => {
      if (typeof window === "undefined") return;
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) {
        setLiveSelection(null);
        return;
      }
      const raw = sel.toString().replace(/\s+/g, " ").trim();
      if (raw.length < 2) {
        setLiveSelection(null);
        return;
      }
      let node: Node | null = sel.anchorNode;
      while (node && node.nodeType !== 1) {
        node = node.parentNode;
      }
      const el = (node as HTMLElement | null)?.closest?.("[data-block-id]");
      const blockId = el?.getAttribute("data-block-id");
      if (!blockId) {
        setLiveSelection(null);
        return;
      }
      setLiveSelection({ blockId, excerpt: raw });
    };

    document.addEventListener("selectionchange", checkSelection);
    return () => {
      document.removeEventListener("selectionchange", checkSelection);
    };
  }, []);

  const handleQuickHighlight = (color: HighlightColor) => {
    if (!liveSelection) return;
    onAddHighlight(liveSelection.blockId, liveSelection.excerpt, color);
    window.getSelection()?.removeAllRanges();
    setLiveSelection(null);
  };

  const openNoteModalForSelection = () => {
    if (!liveSelection) return;
    setEditingHighlight({
      blockId: liveSelection.blockId,
      excerpt: liveSelection.excerpt,
    });
    setHighlightColor("amber");
    setHighlightNote("");
    window.getSelection()?.removeAllRanges();
    setLiveSelection(null);
  };

  const openEditExistingHighlight = (h: ChapterHighlight) => {
    setEditingHighlight({
      existingId: h.id,
      blockId: h.blockId,
      excerpt: h.excerpt,
    });
    setHighlightColor(h.color);
    setHighlightNote(h.note ?? "");
  };

  // Report reading progress
  useEffect(() => {
    onUpdateProgress(safePageIndex, pages.length);
  }, [safePageIndex, pages.length, onUpdateProgress]);

  // Load browser TTS voices
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const load = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) setVoices(list);
    };
    load();
    window.speechSynthesis.onvoiceschanged = load;
    return () => {
      window.speechSynthesis.cancel();
      ttsActiveRef.current = false;
    };
  }, []);

  const stopTts = useCallback(() => {
    ttsActiveRef.current = false;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setTtsStatus("idle");
    setSpeakingBlockId(null);
  }, []);

  const speakAtPointer = useCallback(
    (idx: number) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      const queue = ttsQueueRef.current;
      if (!ttsActiveRef.current || idx >= queue.length) {
        stopTts();
        return;
      }

      const item = queue[idx];
      const text = blockToSpeechText(item.block);
      if (!text.trim()) {
        ttsPointerRef.current = idx + 1;
        speakAtPointer(idx + 1);
        return;
      }

      ttsPointerRef.current = idx;
      setSpeakingBlockId(item.block.id);
      if (settings.layout === "paginated") {
        setPageIndex(item.pageIdx);
      }

      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = settings.ttsRate;
      if (settings.ttsVoiceURI) {
        const chosen = voices.find((v) => v.voiceURI === settings.ttsVoiceURI);
        if (chosen) utter.voice = chosen;
      }

      utter.onend = () => {
        if (ttsActiveRef.current) {
          speakAtPointer(idx + 1);
        }
      };
      utter.onerror = () => {
        if (ttsActiveRef.current) {
          stopTts();
        }
      };

      window.speechSynthesis.speak(utter);
    },
    [settings.layout, settings.ttsRate, settings.ttsVoiceURI, stopTts, voices]
  );

  const handlePlayPauseTts = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (ttsStatus === "playing") {
      window.speechSynthesis.pause();
      setTtsStatus("paused");
      return;
    }
    if (ttsStatus === "paused") {
      window.speechSynthesis.resume();
      setTtsStatus("playing");
      return;
    }

    // Build queue starting from current page
    window.speechSynthesis.cancel();
    const queue: { block: ChapterBlock; pageIdx: number }[] = [];
    const startPage = settings.layout === "paginated" ? safePageIndex : 0;
    for (let p = startPage; p < pages.length; p++) {
      for (const b of pages[p]) {
        queue.push({ block: b, pageIdx: p });
      }
    }
    ttsQueueRef.current = queue;
    ttsActiveRef.current = true;
    setTtsStatus("playing");
    speakAtPointer(0);
  };

  const goPrev = useCallback(() => {
    setPageIndex((p) => Math.max(0, p - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const goNext = useCallback(() => {
    setPageIndex((p) => Math.min(pages.length - 1, p + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pages.length]);

  // Keyboard navigation
  useEffect(() => {
    if (settings.layout !== "paginated") return;
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === "ArrowRight" || e.key === "PageDown") {
        goNext();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        goPrev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [settings.layout, goNext, goPrev]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (settings.layout !== "paginated") return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (settings.layout !== "paginated" || !touchStartRef.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const updateSetting = <K extends keyof ReaderSettings>(
    key: K,
    val: ReaderSettings[K]
  ) => {
    onUpdateSettings({ ...settings, [key]: val });
  };

  const isCurrentBookmarked = bookmarks.includes(safePageIndex);

  const renderBlock = (block: ChapterBlock) => {
    const isSpeaking = speakingBlockId === block.id;
    const blockHighlights = highlightsByBlockId[block.id] ?? [];
    const speakingRing = isSpeaking
      ? "ring-2 ring-amber-500/70 rounded-xl px-2.5 py-1.5 -mx-2.5 transition-all"
      : "";

    if (block.type === "scene_break") {
      return (
        <div
          key={block.id}
          className={`my-7 flex items-center justify-center gap-3 opacity-45 ${theme.muted}`}
        >
          <span className="h-1 w-1 rounded-full bg-current" />
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          <span className="h-1 w-1 rounded-full bg-current" />
        </div>
      );
    }

    if (block.type === "heading") {
      return (
        <h2
          key={block.id}
          className={`mt-8 mb-3 font-reader-editorial font-bold tracking-tight ${theme.text} ${speakingRing}`}
          style={{ fontSize: `${Math.round(settings.fontSize * 1.32)}px` }}
        >
          {block.text}
        </h2>
      );
    }

    if (block.type === "math" && block.latex) {
      return (
        <div key={block.id} className={speakingRing}>
          <DisplayMathBlock latex={block.latex} label={block.label} />
        </div>
      );
    }

    if (block.type === "code" && (block.code || block.text)) {
      const codeStr = block.code ?? block.text ?? "";
      const isCopied = copiedCodeId === block.id;
      return (
        <div
          key={block.id}
          data-block-id={block.id}
          className={`my-6 overflow-hidden rounded-2xl border border-stone-700/60 bg-[#14171f] text-stone-100 shadow-sm font-sans ${speakingRing}`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-stone-700/60 bg-[#1b202b] px-4 py-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <Code2 className="h-3.5 w-3.5 text-amber-400 shrink-0" />
              <span className="font-semibold text-stone-200 truncate">
                {block.title || "Code Example"}
              </span>
              {block.language && (
                <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider text-amber-300">
                  {block.language}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(codeStr).catch(() => {});
                setCopiedCodeId(block.id);
                setTimeout(() => setCopiedCodeId(null), 1800);
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-stone-200 hover:bg-white/20 transition shrink-0"
            >
              {isCopied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-emerald-100/95">
            <code>{codeStr}</code>
          </pre>
          {block.caption && (
            <div className="border-t border-stone-700/60 bg-[#191d27] px-4 py-2.5 text-xs leading-relaxed text-stone-300">
              <MathText
                text={block.caption}
                highlights={blockHighlights}
                isDark={true}
                onClickHighlight={openEditExistingHighlight}
              />
            </div>
          )}
        </div>
      );
    }

    if (block.type === "theorem") {
      return (
        <div
          key={block.id}
          data-block-id={block.id}
          className={`my-6 rounded-2xl border-l-4 border-sky-600/80 border p-4 sm:p-5 ${theme.surface} ${theme.border} ${speakingRing}`}
        >
          <p className="font-sans text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 mb-1.5">
            {block.title || "Theorem"}
          </p>
          <div
            className="italic"
            style={{
              fontSize: `${settings.fontSize}px`,
              lineHeight: settings.lineHeight,
            }}
          >
            <MathText
              text={block.text ?? ""}
              highlights={blockHighlights}
              isDark={isDarkTheme}
              onClickHighlight={openEditExistingHighlight}
            />
          </div>
        </div>
      );
    }

    if (block.type === "proof") {
      return (
        <div
          key={block.id}
          data-block-id={block.id}
          className={`my-5 rounded-xl border-l-2 pl-4 py-1 ${theme.border} ${speakingRing}`}
          style={{
            fontSize: `${Math.max(14, settings.fontSize - 1)}px`,
            lineHeight: settings.lineHeight,
          }}
        >
          <span className={`font-semibold italic mr-2 ${theme.accent}`}>
            {block.title || "Proof"}.
          </span>
          <MathText
            text={block.text ?? ""}
            highlights={blockHighlights}
            isDark={isDarkTheme}
            onClickHighlight={openEditExistingHighlight}
          />
          <span
            className="ml-2 inline-block align-baseline text-sm opacity-75"
            title="Q.E.D."
          >
            ∎
          </span>
        </div>
      );
    }

    if (block.type === "pullquote") {
      return (
        <blockquote
          key={block.id}
          data-block-id={block.id}
          className={`my-6 border-l-4 border-amber-600/80 pl-5 italic ${theme.text} ${speakingRing}`}
          style={{
            fontSize: `${Math.round(settings.fontSize * 1.08)}px`,
            lineHeight: settings.lineHeight,
          }}
        >
          &ldquo;
          <MathText
            text={block.text ?? ""}
            highlights={blockHighlights}
            isDark={isDarkTheme}
            onClickHighlight={openEditExistingHighlight}
          />
          &rdquo;
        </blockquote>
      );
    }

    if (block.type === "callout") {
      return (
        <aside
          key={block.id}
          data-block-id={block.id}
          className={`my-6 rounded-2xl border p-4 sm:p-5 ${theme.surface} ${theme.border} ${speakingRing}`}
        >
          {block.title && (
            <p
              className={`text-xs font-bold uppercase tracking-wider mb-1.5 ${theme.accent}`}
            >
              {block.title}
            </p>
          )}
          <p
            style={{
              fontSize: `${Math.max(14, settings.fontSize - 1)}px`,
              lineHeight: settings.lineHeight,
            }}
          >
            <MathText
              text={block.text ?? ""}
              highlights={blockHighlights}
              isDark={isDarkTheme}
              onClickHighlight={openEditExistingHighlight}
            />
          </p>
        </aside>
      );
    }

    if (block.type === "list") {
      return (
        <div
          key={block.id}
          data-block-id={block.id}
          className={`my-5 ${speakingRing}`}
        >
          {block.title && (
            <p className={`mb-2 font-semibold ${theme.accent}`}>
              {block.title}
            </p>
          )}
          <ul
            className="list-disc pl-6 space-y-2"
            style={{
              fontSize: `${settings.fontSize}px`,
              lineHeight: settings.lineHeight,
            }}
          >
            {(block.items ?? []).map((item, idx) => (
              <li key={idx}>
                <MathText
                  text={item}
                  highlights={blockHighlights}
                  isDark={isDarkTheme}
                  onClickHighlight={openEditExistingHighlight}
                />
              </li>
            ))}
          </ul>
        </div>
      );
    }

    if (block.type === "dialogue") {
      return (
        <div
          key={block.id}
          data-block-id={block.id}
          className={`my-4 pl-4 border-l-2 ${theme.border} ${speakingRing}`}
          style={{
            fontSize: `${settings.fontSize}px`,
            lineHeight: settings.lineHeight,
          }}
        >
          {block.speaker && (
            <span className={`font-bold mr-2 ${theme.accent}`}>
              {block.speaker}:
            </span>
          )}
          <span>
            &ldquo;
            <MathText
              text={block.text ?? ""}
              highlights={blockHighlights}
              isDark={isDarkTheme}
              onClickHighlight={openEditExistingHighlight}
            />
            &rdquo;
          </span>
        </div>
      );
    }

    // Standard Paragraph
    return (
      <p
        key={block.id}
        data-block-id={block.id}
        className={`mb-5 transition-colors ${speakingRing}`}
        style={{
          fontSize: `${settings.fontSize}px`,
          lineHeight: settings.lineHeight,
        }}
      >
        <MathText
          text={block.text ?? ""}
          highlights={blockHighlights}
          isDark={isDarkTheme}
          onClickHighlight={openEditExistingHighlight}
        />
      </p>
    );
  };

  const blocksToRender =
    settings.layout === "paginated"
      ? pages[safePageIndex] ?? []
      : chapter.blocks;

  const isLastView =
    settings.layout === "scroll" || safePageIndex === pages.length - 1;

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 ${theme.bg} ${theme.text}`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Kindle Reader Bar */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md ${theme.border} ${theme.bg}/95`}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 sm:px-5 py-2.5">
          <button
            onClick={() => {
              stopTts();
              onExit();
            }}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold hover:bg-black/10 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Back</span>
          </button>

          <div className="min-w-0 flex-1 text-center px-2">
            <p className={`text-[11px] font-semibold truncate ${theme.muted}`}>
              {chapter.bookTitle} · Ch. {chapter.chapterNumber}
            </p>
            <p className="text-xs font-bold truncate">{chapter.chapterTitle}</p>
          </div>

          <div className="flex items-center gap-1">
            {/* TTS Toggle */}
            <button
              onClick={() => setShowTtsBar((v) => !v)}
              title="Listen with Text-to-Speech"
              className={`rounded-full p-2 transition ${
                showTtsBar || ttsStatus !== "idle"
                  ? "bg-amber-600 text-white"
                  : "hover:bg-black/10"
              }`}
            >
              <Volume2 className="h-4 w-4" />
            </button>

            {/* Typography / Theme Aa */}
            <button
              onClick={() => setShowAppearance((v) => !v)}
              title="Appearance & Font Settings"
              className={`rounded-full px-2.5 py-1.5 text-xs font-bold transition ${
                showAppearance ? "bg-amber-600 text-white" : "hover:bg-black/10"
              }`}
            >
              Aa
            </button>

            {/* Bookmark */}
            <button
              onClick={() => onToggleBookmark(safePageIndex)}
              title={
                isCurrentBookmarked ? "Remove bookmark" : "Bookmark this page"
              }
              className={`rounded-full p-2 transition ${
                isCurrentBookmarked ? "text-amber-500" : "hover:bg-black/10"
              }`}
            >
              <Bookmark
                className={`h-4 w-4 ${
                  isCurrentBookmarked ? "fill-current" : ""
                }`}
              />
            </button>

            {/* Highlights & Bookmarks Drawer */}
            <button
              onClick={() => setShowDrawer(true)}
              title="Highlights & Bookmarks"
              className="relative rounded-full p-2 hover:bg-black/10 transition"
            >
              <Highlighter className="h-4 w-4" />
              {chapterHighlights.length > 0 && (
                <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-amber-500" />
              )}
            </button>
          </div>
        </div>

        {/* Text-to-Speech Control Strip */}
        {showTtsBar && (
          <div
            className={`border-t px-4 py-2.5 ${theme.border} ${theme.surface}`}
          >
            <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePlayPauseTts}
                  className="inline-flex items-center gap-1.5 rounded-full bg-amber-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-800 transition"
                >
                  {ttsStatus === "playing" ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      <span>
                        {ttsStatus === "paused" ? "Resume" : "Read Aloud"}
                      </span>
                    </>
                  )}
                </button>
                {ttsStatus !== "idle" && (
                  <button
                    onClick={stopTts}
                    className={`rounded-full border p-1.5 ${theme.border}`}
                    aria-label="Stop reading aloud"
                  >
                    <Square className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <select
                  value={settings.ttsRate}
                  onChange={(e) =>
                    updateSetting("ttsRate", Number(e.target.value))
                  }
                  className={`rounded-lg border px-2 py-1 text-xs ${theme.border} ${theme.bg}`}
                >
                  {[0.75, 0.9, 1.0, 1.15, 1.25, 1.5, 1.75, 2.0].map((r) => (
                    <option key={r} value={r}>
                      {r}x speed
                    </option>
                  ))}
                </select>

                {voices.length > 0 && (
                  <select
                    value={settings.ttsVoiceURI}
                    onChange={(e) =>
                      updateSetting("ttsVoiceURI", e.target.value)
                    }
                    className={`max-w-[180px] rounded-lg border px-2 py-1 text-xs ${theme.border} ${theme.bg}`}
                  >
                    <option value="">Default Device Voice</option>
                    {voices.map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Appearance Popover Panel */}
        {showAppearance && (
          <div
            className={`border-t px-4 py-4 ${theme.border} ${theme.surface} shadow-lg`}
          >
            <div className="mx-auto max-w-3xl space-y-4">
              {/* Themes */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`text-xs font-bold uppercase ${theme.muted}`}>
                  Theme
                </span>
                <div className="flex items-center gap-2">
                  {(
                    [
                      { id: "paper", label: "Paper", swatch: "#fcfbf7" },
                      { id: "sepia", label: "Sepia", swatch: "#f4ecd8" },
                      { id: "slate", label: "Slate", swatch: "#1b222c" },
                      { id: "oled", label: "OLED", swatch: "#09090b" },
                    ] as { id: ReaderTheme; label: string; swatch: string }[]
                  ).map((t) => (
                    <button
                      key={t.id}
                      onClick={() => updateSetting("theme", t.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                        settings.theme === t.id
                          ? "border-amber-500 ring-2 ring-amber-500/30"
                          : theme.border
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-stone-400/50"
                        style={{ backgroundColor: t.swatch }}
                      />
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Font & Layout */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span
                    className={`block text-[11px] font-bold uppercase mb-1.5 ${theme.muted}`}
                  >
                    Typeface
                  </span>
                  <div className="flex gap-1.5">
                    {(
                      [
                        { id: "serif", label: "Book" },
                        { id: "editorial", label: "Editorial" },
                        { id: "sans", label: "Sans" },
                        { id: "mono", label: "Mono" },
                      ] as { id: ReaderFont; label: string }[]
                    ).map((f) => (
                      <button
                        key={f.id}
                        onClick={() => updateSetting("font", f.id)}
                        className={`flex-1 rounded-lg border py-1.5 text-xs font-semibold ${
                          settings.font === f.id
                            ? "border-amber-500 bg-amber-600 text-white"
                            : theme.border
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span
                    className={`block text-[11px] font-bold uppercase mb-1.5 ${theme.muted}`}
                  >
                    Reading Mode & Margins
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => updateSetting("layout", "paginated")}
                      className={`flex-1 rounded-lg border py-1.5 text-xs font-semibold ${
                        settings.layout === "paginated"
                          ? "border-amber-500 bg-amber-600 text-white"
                          : theme.border
                      }`}
                    >
                      Pages
                    </button>
                    <button
                      onClick={() => updateSetting("layout", "scroll")}
                      className={`flex-1 rounded-lg border py-1.5 text-xs font-semibold ${
                        settings.layout === "scroll"
                          ? "border-amber-500 bg-amber-600 text-white"
                          : theme.border
                      }`}
                    >
                      Scroll
                    </button>
                    <button
                      onClick={() =>
                        updateSetting(
                          "marginSize",
                          settings.marginSize === "compact"
                            ? "comfortable"
                            : settings.marginSize === "comfortable"
                            ? "wide"
                            : "compact"
                        )
                      }
                      className={`flex-1 rounded-lg border py-1.5 text-xs font-semibold capitalize ${theme.border}`}
                    >
                      {settings.marginSize}
                    </button>
                  </div>
                </div>
              </div>

              {/* Font Size & Line Height Sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className={theme.muted}>Font Size</span>
                    <span className="font-semibold">{settings.fontSize}px</span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={26}
                    step={1}
                    value={settings.fontSize}
                    onChange={(e) =>
                      updateSetting("fontSize", Number(e.target.value))
                    }
                    className="w-full accent-amber-600"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className={theme.muted}>Line Spacing</span>
                    <span className="font-semibold">
                      {settings.lineHeight.toFixed(2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1.45}
                    max={2.1}
                    step={0.05}
                    value={settings.lineHeight}
                    onChange={(e) =>
                      updateSetting("lineHeight", Number(e.target.value))
                    }
                    className="w-full accent-amber-600"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Reading Page Canvas */}
      <main className="relative flex-1 flex flex-col">
        {/* Subtle Left / Right Edge Tap Buttons on Wide Screens in Paginated Mode */}
        {settings.layout === "paginated" && (
          <>
            <button
              onClick={goPrev}
              disabled={safePageIndex === 0}
              aria-label="Previous page"
              className="hidden md:flex fixed left-3 top-1/2 -translate-y-1/2 z-20 h-14 w-11 items-center justify-center rounded-full opacity-35 hover:opacity-100 hover:bg-black/10 disabled:opacity-0 transition"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              onClick={goNext}
              disabled={safePageIndex >= pages.length - 1}
              aria-label="Next page"
              className="hidden md:flex fixed right-3 top-1/2 -translate-y-1/2 z-20 h-14 w-11 items-center justify-center rounded-full opacity-35 hover:opacity-100 hover:bg-black/10 disabled:opacity-0 transition"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        )}

        <article
          className={`mx-auto w-full flex-1 pt-8 pb-16 ${MARGIN_CLASS[settings.marginSize]} ${FONT_CLASS[settings.font]}`}
        >
          {/* Chapter Title Header on Page 1 (or Top of Scroll) */}
          {(settings.layout === "scroll" || safePageIndex === 0) && (
            <div className={`mb-8 pb-6 border-b ${theme.border}`}>
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-widest">
                <span className={theme.accent}>
                  Chapter {chapter.chapterNumber}
                </span>
                <span className={theme.muted}>·</span>
                <span className={theme.muted}>
                  Voice: {chapter.narratorStyle}
                </span>
              </div>
              <h1 className="mt-2 font-reader-editorial text-3xl sm:text-4xl font-bold leading-tight">
                {chapter.chapterTitle}
              </h1>
              {chapter.epigraph && (
                <div className={`mt-5 pl-4 border-l-2 ${theme.border} italic`}>
                  <p className="text-sm sm:text-base opacity-85">
                    &ldquo;{chapter.epigraph.quote}&rdquo;
                  </p>
                  {chapter.epigraph.attribution && (
                    <p className={`mt-1 text-xs not-italic ${theme.muted}`}>
                      — {chapter.epigraph.attribution}
                    </p>
                  )}
                </div>
              )}
              <p className={`mt-4 text-[11px] font-sans ${theme.muted}`}>
                Tip: Select any word or phrase to highlight only that exact text
                or add a margin note.
                {settings.layout === "paginated"
                  ? " Swipe left/right to turn pages."
                  : ""}
              </p>
            </div>
          )}

          {/* Rendered Chapter Blocks */}
          <div>{blocksToRender.map((block) => renderBlock(block))}</div>

          {/* End-of-Chapter Takeaways, Reflections & Mark Complete */}
          {isLastView && (
            <div className={`mt-10 pt-8 border-t space-y-6 ${theme.border}`}>
              {chapter.keyTakeaways && chapter.keyTakeaways.length > 0 && (
                <div
                  className={`rounded-2xl border p-5 ${theme.surface} ${theme.border}`}
                >
                  <h3
                    className={`font-sans text-xs font-bold uppercase tracking-wider mb-3 ${theme.accent}`}
                  >
                    Key Takeaways
                  </h3>
                  <ul className="space-y-2 text-sm leading-relaxed list-disc pl-5">
                    {chapter.keyTakeaways.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              )}

              {chapter.reflectionPrompts &&
                chapter.reflectionPrompts.length > 0 && (
                  <div
                    className={`rounded-2xl border p-5 ${theme.surface} ${theme.border}`}
                  >
                    <h3
                      className={`font-sans text-xs font-bold uppercase tracking-wider mb-3 ${theme.accent}`}
                    >
                      Reflection Questions
                    </h3>
                    <ol className="space-y-2 text-sm leading-relaxed list-decimal pl-5">
                      {chapter.reflectionPrompts.map((q, i) => (
                        <li key={i}>{q}</li>
                      ))}
                    </ol>
                  </div>
                )}

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 font-sans">
                <div>
                  <p className="text-sm font-bold">
                    {isCompleted
                      ? "Chapter Marked Completed"
                      : "Finished this chapter?"}
                  </p>
                  <p className={`text-xs ${theme.muted}`}>
                    Your completion status stays saved even if you delete the
                    chapter file later.
                  </p>
                </div>
                <button
                  onClick={onToggleComplete}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                    isCompleted
                      ? "bg-emerald-600 text-white hover:bg-emerald-700"
                      : "bg-stone-900 text-amber-50 hover:bg-stone-800"
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {isCompleted ? "Completed ✓" : "Mark Chapter Complete"}
                  </span>
                </button>
              </div>
            </div>
          )}
        </article>
      </main>

      {/* Bottom Kindle Status & Page Turn Footer */}
      <footer
        className={`sticky bottom-0 z-20 border-t px-4 py-2.5 backdrop-blur-md ${theme.border} ${theme.bg}/95`}
      >
        <div className="mx-auto max-w-3xl">
          {settings.layout === "paginated" ? (
            <div className="flex items-center justify-between gap-3">
              <button
                onClick={goPrev}
                disabled={safePageIndex === 0}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold disabled:opacity-30 ${theme.border}`}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Prev</span>
              </button>

              <div className="flex-1 flex flex-col items-center">
                <input
                  type="range"
                  min={0}
                  max={Math.max(0, pages.length - 1)}
                  value={safePageIndex}
                  onChange={(e) => setPageIndex(Number(e.target.value))}
                  aria-label="Page scrubber"
                  className="w-full max-w-xs accent-amber-600 h-1.5"
                />
                <div
                  className={`mt-1 flex items-center gap-3 text-[11px] font-medium ${theme.muted}`}
                >
                  <span>
                    Page {safePageIndex + 1} of {pages.length}
                  </span>
                  <span>·</span>
                  <span>{pctRead}%</span>
                  <span>·</span>
                  <span>~{minsRemaining} min left</span>
                </div>
              </div>

              <button
                onClick={goNext}
                disabled={safePageIndex >= pages.length - 1}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold disabled:opacity-30 ${theme.border}`}
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div
              className={`flex items-center justify-between text-xs ${theme.muted}`}
            >
              <span>
                Scroll Mode · {totalWords.toLocaleString()} words (~
                {Math.max(1, Math.round(totalWords / 230))} min read)
              </span>
              <button
                onClick={onToggleComplete}
                className={`inline-flex items-center gap-1 font-semibold ${
                  isCompleted ? "text-emerald-600" : theme.accent
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{isCompleted ? "Completed" : "Mark Complete"}</span>
              </button>
            </div>
          )}
        </div>
      </footer>

      {/* Floating Exact-Selection Highlight Bar (Tablet & Desktop) */}
      {liveSelection && !editingHighlight && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 w-[92vw] max-w-md rounded-2xl border border-stone-700/40 bg-stone-900/95 px-4 py-2.5 text-white shadow-2xl backdrop-blur-md">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-stone-300">
                Highlight:
              </span>
              {(
                [
                  { id: "amber", cls: "bg-amber-400" },
                  { id: "sage", cls: "bg-emerald-400" },
                  { id: "sky", cls: "bg-sky-400" },
                  { id: "rose", cls: "bg-rose-400" },
                ] as { id: HighlightColor; cls: string }[]
              ).map((c) => (
                <button
                  key={c.id}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleQuickHighlight(c.id)}
                  className={`h-6 w-6 rounded-full ${c.cls} hover:scale-110 active:scale-95 transition`}
                  aria-label={`Highlight selection in ${c.id}`}
                />
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={openNoteModalForSelection}
                className="rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-amber-200 hover:bg-white/25 transition"
              >
                + Note
              </button>
              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  window.getSelection()?.removeAllRanges();
                  setLiveSelection(null);
                }}
                className="rounded-lg p-1 text-stone-400 hover:text-white"
                aria-label="Dismiss selection bar"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <p className="mt-1 text-[10px] text-stone-400 truncate italic">
            &ldquo;{liveSelection.excerpt}&rdquo;
          </p>
        </div>
      )}

      {/* Exact-Phrase Highlight & Note Modal */}
      {editingHighlight && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
          onClick={() => setEditingHighlight(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-5 text-stone-900 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Highlighter className="h-4 w-4 text-amber-700" />
                <h3 className="text-sm font-bold">Highlight & Note</h3>
              </div>
              <button
                onClick={() => setEditingHighlight(null)}
                className="rounded-full p-1 text-stone-400 hover:text-stone-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 rounded-xl bg-stone-100 p-3 text-xs italic text-stone-700 line-clamp-3">
              &ldquo;{editingHighlight.excerpt}&rdquo;
            </p>

            <div className="mt-4 flex items-center gap-2">
              {(
                [
                  { id: "amber", cls: "bg-amber-400" },
                  { id: "sage", cls: "bg-emerald-400" },
                  { id: "sky", cls: "bg-sky-400" },
                  { id: "rose", cls: "bg-rose-400" },
                ] as { id: HighlightColor; cls: string }[]
              ).map((c) => (
                <button
                  key={c.id}
                  onClick={() => setHighlightColor(c.id)}
                  className={`h-8 w-8 rounded-full ${c.cls} transition ${
                    highlightColor === c.id
                      ? "ring-2 ring-stone-900 ring-offset-2 scale-105"
                      : "opacity-75 hover:opacity-100"
                  }`}
                  aria-label={`Select ${c.id} highlight`}
                />
              ))}
            </div>

            <textarea
              value={highlightNote}
              onChange={(e) => setHighlightNote(e.target.value)}
              rows={2}
              placeholder="Optional margin note..."
              className="mt-4 w-full rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs text-stone-800 focus:border-amber-600 focus:bg-white focus:outline-none"
            />

            <div className="mt-4 flex items-center justify-between gap-2">
              {editingHighlight.existingId ? (
                <button
                  onClick={() => {
                    onDeleteHighlight(editingHighlight.existingId!);
                    setEditingHighlight(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </button>
              ) : (
                <span />
              )}

              <button
                onClick={() => {
                  onAddHighlight(
                    editingHighlight.blockId,
                    editingHighlight.excerpt,
                    highlightColor,
                    highlightNote.trim() || undefined
                  );
                  setEditingHighlight(null);
                }}
                className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-amber-50 hover:bg-stone-800"
              >
                Save Highlight
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-Over Highlights & Bookmarks Drawer */}
      {showDrawer && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
          onClick={() => setShowDrawer(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="h-full w-full max-w-sm overflow-y-auto bg-white p-5 text-stone-900 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-amber-700" />
                <h3 className="font-reader-editorial text-lg font-bold">
                  Notes & Bookmarks
                </h3>
              </div>
              <button
                onClick={() => setShowDrawer(false)}
                className="rounded-full p-1 text-stone-400 hover:text-stone-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Bookmarks */}
            <div className="mt-5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Bookmarked Pages ({bookmarks.length})
              </h4>
              {bookmarks.length === 0 ? (
                <p className="mt-2 text-xs text-stone-500">
                  Tap the bookmark icon in the top bar to save a page.
                </p>
              ) : (
                <div className="mt-2 flex flex-wrap gap-2">
                  {bookmarks.map((pIdx) => (
                    <button
                      key={pIdx}
                      onClick={() => {
                        setPageIndex(pIdx);
                        setShowDrawer(false);
                      }}
                      className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                    >
                      Page {pIdx + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Highlights */}
            <div className="mt-6">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  Chapter Highlights ({chapterHighlights.length})
                </h4>
                {chapterHighlights.length > 0 && (
                  <button
                    onClick={() => {
                      const md = exportHighlightsMarkdown(
                        chapterHighlights,
                        chapter.chapterTitle
                      );
                      const blob = new Blob([md], {
                        type: "text/markdown;charset=utf-8",
                      });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = `highlights-ch${chapter.chapterNumber}.md`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 hover:underline"
                  >
                    <Download className="h-3 w-3" />
                    <span>Export .md</span>
                  </button>
                )}
              </div>

              {chapterHighlights.length === 0 ? (
                <p className="mt-2 text-xs text-stone-500">
                  Tap any paragraph while reading to highlight it or add a note.
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  {chapterHighlights.map((h) => (
                    <div
                      key={h.id}
                      className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs"
                    >
                      <p className="italic text-stone-700 line-clamp-4">
                        &ldquo;{h.excerpt}&rdquo;
                      </p>
                      {h.note && (
                        <p className="mt-1.5 font-medium text-stone-900">
                          Note: {h.note}
                        </p>
                      )}
                      <button
                        onClick={() => onDeleteHighlight(h.id)}
                        className="mt-2 text-[11px] font-semibold text-rose-600 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
