"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  BookMarked,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Dices,
  Download,
  Eye,
  EyeOff,
  FileJson,
  Lock,
  Sparkles,
  Upload,
} from "lucide-react";
import {
  BookChapterOutline,
  BookItem,
  CefrLevel,
  ChapterContent,
  DifficultyLevel,
  MetaphorDensity,
  PacingStyle,
  PromptSettings,
} from "@/types/narrata";
import { getNarratorById, NARRATORS } from "@/lib/narrators";
import {
  buildChapterGeneratorPrompt,
  CEFR_META,
  estimateWordCount,
  getSubchapterOptionsForPages,
  TOP_LANGUAGES,
} from "@/lib/promptKit";
import { parseAndSanitizeChapterJson } from "@/lib/jsonSanitizer";

interface ChapterStudioProps {
  book: BookItem;
  chapter: BookChapterOutline;
  settings: PromptSettings;
  hasSavedChapter: boolean;
  isCompleted: boolean;
  onBack: () => void;
  onUpdateSettings: (next: PromptSettings) => void;
  onReadSavedChapter: () => void;
  onLaunchChapter: (content: ChapterContent, saveToDevice: boolean) => void;
}

export function ChapterStudio({
  book,
  chapter,
  settings,
  hasSavedChapter,
  isCompleted,
  onBack,
  onUpdateSettings,
  onReadSavedChapter,
  onLaunchChapter,
}: ChapterStudioProps) {
  const [copied, setCopied] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [narratorFilter, setNarratorFilter] = useState("");
  const [rawJson, setRawJson] = useState("");
  const [saveToDevice, setSaveToDevice] = useState(true);
  const [parseError, setParseError] = useState<string | null>(null);
  const [parseWarnings, setParseWarnings] = useState<string[]>([]);
  const [validatedChapter, setValidatedChapter] =
    useState<ChapterContent | null>(null);
  const [validatedWords, setValidatedWords] = useState(0);
  const [randomRollIndex, setRandomRollIndex] = useState(() =>
    Math.floor(Math.random() * NARRATORS.length)
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isRandomNarrator = settings.narratorId === "random";

  const selectedNarrator = useMemo(
    () =>
      isRandomNarrator
        ? NARRATORS[randomRollIndex % NARRATORS.length]
        : getNarratorById(settings.narratorId),
    [isRandomNarrator, randomRollIndex, settings.narratorId]
  );

  const subchapterMeta = useMemo(
    () => getSubchapterOptionsForPages(settings.targetPages),
    [settings.targetPages]
  );

  const systemLang = settings.nativeLanguage || "English";
  const isA0 = (settings.cefrLevel || "C1") === "A0";
  const availableLanguages = useMemo(
    () =>
      isA0
        ? TOP_LANGUAGES.filter((l) => l !== systemLang)
        : [...TOP_LANGUAGES],
    [isA0, systemLang]
  );

  const handleSelectCefr = (lvl: CefrLevel) => {
    if (lvl === "A0" && settings.language === systemLang) {
      const firstOther =
        TOP_LANGUAGES.find((l) => l !== systemLang) ?? "Spanish";
      onUpdateSettings({
        ...settings,
        cefrLevel: lvl,
        language: firstOther,
      });
    } else {
      update("cefrLevel", lvl);
    }
  };

  const handleRollRandomNarrator = () => {
    const nextIdx = Math.floor(Math.random() * NARRATORS.length);
    setRandomRollIndex(nextIdx);
    onUpdateSettings({ ...settings, narratorId: "random" });
  };

  const filteredNarrators = useMemo(() => {
    const q = narratorFilter.trim().toLowerCase();
    if (!q) return NARRATORS;
    return NARRATORS.filter(
      (n) =>
        n.name.toLowerCase().includes(q) ||
        n.tagline.toLowerCase().includes(q) ||
        n.vibe.toLowerCase().includes(q)
    );
  }, [narratorFilter]);

  const generatedPrompt = useMemo(
    () =>
      buildChapterGeneratorPrompt({
        book,
        chapter,
        narrator: selectedNarrator,
        settings,
      }),
    [book, chapter, selectedNarrator, settings]
  );

  const wordEstimate = useMemo(
    () => estimateWordCount(settings.targetPages),
    [settings.targetPages]
  );

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback copy
      const ta = document.createElement("textarea");
      ta.value = generatedPrompt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleDownloadPrompt = () => {
    const blob = new Blob([generatedPrompt], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `narrata-prompt-ch${chapter.number}-${selectedNarrator.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const validateRawInput = (text: string) => {
    setRawJson(text);
    if (!text.trim()) {
      setParseError(null);
      setParseWarnings([]);
      setValidatedChapter(null);
      setValidatedWords(0);
      return;
    }
    const res = parseAndSanitizeChapterJson(text, {
      bookId: book.id,
      bookTitle: book.title,
      chapterNumber: chapter.number,
      chapterTitle: chapter.title,
      narratorStyle: selectedNarrator.name,
    });
    if (res.ok && res.data) {
      setParseError(null);
      setParseWarnings(res.warnings);
      setValidatedChapter(res.data);
      setValidatedWords(res.wordCount);
    } else {
      setParseError(res.error ?? "Invalid JSON");
      setParseWarnings([]);
      setValidatedChapter(null);
      setValidatedWords(0);
    }
  };

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result : "";
      validateRawInput(content);
    };
    reader.readAsText(file);
  };

  const update = <K extends keyof PromptSettings>(
    key: K,
    value: PromptSettings[K]
  ) => {
    onUpdateSettings({ ...settings, [key]: value });
  };

  return (
    <div className="min-h-screen bg-[#f6f1e7] text-stone-900 pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-stone-200/90 bg-[#f6f1e7]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 sm:px-6 py-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold text-stone-700 hover:bg-stone-200/70 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="truncate max-w-[180px] sm:max-w-xs">
              {book.title}
            </span>
          </button>

          <div className="flex items-center gap-2">
            {isCompleted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Completed
              </span>
            )}
            {hasSavedChapter && (
              <button
                onClick={onReadSavedChapter}
                className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-3.5 py-1.5 text-xs font-semibold text-amber-50 hover:bg-stone-800 transition"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Read Saved</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 sm:px-6 pt-6 space-y-6">
        {/* Chapter Assignment Header */}
        <section className="rounded-3xl border border-stone-200/90 bg-white/90 p-5 sm:p-6 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-amber-100 px-3 py-0.5 text-[11px] font-bold text-amber-900">
              Chapter {chapter.number} of {book.chapters.length}
            </span>
            <span className="text-xs font-medium text-stone-500">
              {book.title}
            </span>
          </div>
          <h1 className="mt-2 font-reader-editorial text-2xl sm:text-3xl font-bold text-stone-900">
            {chapter.title}
          </h1>
          <p className="mt-1.5 text-sm text-stone-600 leading-relaxed">
            {chapter.focus}
          </p>

          {hasSavedChapter && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3">
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-900">
                <BookMarked className="h-4 w-4 text-emerald-700 shrink-0" />
                <span>
                  This chapter is already saved on your tablet. Jump straight
                  back in, or generate a fresh narration below.
                </span>
              </div>
              <button
                onClick={onReadSavedChapter}
                className="rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 transition"
              >
                Open Reader
              </button>
            </div>
          )}
        </section>

        {/* STEP 1: Narrator Voice & Reading Settings (Auto-Saved) */}
        <section className="rounded-3xl border border-stone-200/90 bg-white/90 p-5 sm:p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-reader-editorial text-xl font-bold text-stone-900">
                1. Choose Author Narration & Settings
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Your choices save automatically for future chapters.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-stone-600">
              <Lock className="h-3 w-3 text-amber-700" />
              Topic-Lock Active
            </span>
          </div>

          {/* Author Voice Selector */}
          <div className="mt-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <label className="text-xs font-bold uppercase tracking-wider text-stone-600">
                Author Narration Style ({NARRATORS.length} Voices + Random)
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRollRandomNarrator}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                    isRandomNarrator
                      ? "bg-amber-700 text-white shadow-xs"
                      : "border border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
                  }`}
                >
                  <Dices className="h-3.5 w-3.5" />
                  <span>{isRandomNarrator ? "Re-Roll Random" : "Random Author"}</span>
                </button>
                <input
                  type="text"
                  value={narratorFilter}
                  onChange={(e) => setNarratorFilter(e.target.value)}
                  placeholder="Filter authors..."
                  className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs text-stone-700 focus:border-amber-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto pr-1">
              {filteredNarrators.map((n) => {
                const active = n.id === settings.narratorId;
                return (
                  <button
                    key={n.id}
                    onClick={() => update("narratorId", n.id)}
                    className={`rounded-2xl border p-3 text-left transition ${
                      active
                        ? "border-amber-600 bg-amber-50/90 ring-2 ring-amber-500/25"
                        : "border-stone-200 bg-white hover:border-stone-300 hover:bg-stone-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-stone-900">
                        {n.name}
                      </span>
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: n.accentColor }}
                      />
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-stone-600 line-clamp-2">
                      {n.tagline}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Active Voice Topic-Lock Summary */}
            <div className="mt-3 rounded-2xl border border-amber-200/80 bg-amber-50/60 p-3.5 text-xs text-stone-700">
              <p className="font-semibold text-amber-950">
                {isRandomNarrator ? "Randomly Rolled Voice: " : "Voice Active: "}
                {selectedNarrator.name} —{" "}
                <span className="font-normal text-stone-700">
                  {selectedNarrator.vibe}
                </span>
              </p>
              <p className="mt-1 text-[11px] text-stone-600 leading-relaxed">
                <span className="font-semibold text-amber-900">
                  Topic Lock:
                </span>{" "}
                {selectedNarrator.antiDriftGuardrail}
              </p>
            </div>
          </div>

          {/* Length Slider (5 to 50 Pages) */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-stone-600">
                  Target Chapter Length
                </label>
                <span className="rounded-full bg-stone-900 px-2.5 py-0.5 text-xs font-bold text-amber-200">
                  {settings.targetPages} Kindle pages
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={50}
                step={1}
                value={settings.targetPages}
                onChange={(e) => {
                  const nextPages = Number(e.target.value);
                  const nextMeta = getSubchapterOptionsForPages(nextPages);
                  const nextSub =
                    settings.subchapterCount > 0 &&
                    !nextMeta.options.includes(settings.subchapterCount)
                      ? 0
                      : settings.subchapterCount;
                  onUpdateSettings({
                    ...settings,
                    targetPages: nextPages,
                    subchapterCount: nextSub,
                  });
                }}
                className="mt-3 w-full accent-amber-700 cursor-pointer"
              />
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-stone-500">
                <span>5 pgs (Quick)</span>
                <span>
                  ~{wordEstimate.targetWords.toLocaleString()} words (~
                  {Math.round(wordEstimate.targetWords / 230)} min read)
                </span>
                <span>50 pgs (Epic)</span>
              </div>
            </div>

            {/* Topic Depth Picker */}
            <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4">
              <label className="text-xs font-bold uppercase tracking-wider text-stone-600">
                Topic Depth (Subject Rigor)
              </label>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "accessible", label: "Accessible" },
                    { id: "general", label: "General Reader" },
                    { id: "deep", label: "Deep Dive" },
                    { id: "scholarly", label: "Scholarly" },
                  ] as { id: DifficultyLevel; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => update("difficulty", opt.id)}
                    className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      settings.difficulty === opt.id
                        ? "bg-stone-900 text-amber-50"
                        : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-100"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Reading Comprehension & Language Proficiency Level (CEFR A0–C2) */}
          <div className="mt-4 rounded-2xl border border-stone-200 bg-stone-50/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-stone-600">
                Reading Comprehension & Language Level (CEFR A0 – C2)
              </label>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                {CEFR_META[settings.cefrLevel || "C1"].label}
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-7 gap-1.5">
              {(["A0", "A1", "A2", "B1", "B2", "C1", "C2"] as CefrLevel[]).map(
                (lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => handleSelectCefr(lvl)}
                    className={`rounded-xl py-2 text-xs font-bold transition ${
                      (settings.cefrLevel || "C1") === lvl
                        ? "bg-amber-700 text-white shadow-xs"
                        : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-100"
                    }`}
                  >
                    {lvl}
                  </button>
                )
              )}
            </div>

            <p className="mt-2 text-[11px] text-stone-600 leading-relaxed">
              {CEFR_META[settings.cefrLevel || "C1"].description}
            </p>

            {isA0 && (
              <div className="mt-2.5 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-[11px] font-medium text-emerald-900">
                <strong>A0 Language Bridge Active:</strong> Explained in your
                System Language (<strong>{systemLang}</strong>) while gently
                teaching <strong>{settings.language}</strong> phrases,
                pronunciation/script, and beginner grammar.{" "}
                <span className="opacity-80">
                  (Change your System Language in General App Settings to learn{" "}
                  {systemLang} at A0.)
                </span>
              </div>
            )}
          </div>

          {/* Pacing, Metaphors, Subchapters & Language */}
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                Pacing
              </label>
              <div className="flex rounded-xl border border-stone-200 bg-stone-50 p-1">
                {(["brisk", "balanced", "immersive"] as PacingStyle[]).map(
                  (p) => (
                    <button
                      key={p}
                      onClick={() => update("pacing", p)}
                      className={`flex-1 rounded-lg py-1.5 text-xs font-semibold capitalize transition ${
                        settings.pacing === p
                          ? "bg-white text-stone-900 shadow-xs"
                          : "text-stone-500 hover:text-stone-800"
                      }`}
                    >
                      {p}
                    </button>
                  )
                )}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                Analogies & Metaphors
              </label>
              <div className="flex rounded-xl border border-stone-200 bg-stone-50 p-1">
                {(["light", "moderate", "rich"] as MetaphorDensity[]).map(
                  (m) => (
                    <button
                      key={m}
                      onClick={() => update("metaphorDensity", m)}
                      className={`flex-1 rounded-lg py-1.5 text-xs font-semibold capitalize transition ${
                        settings.metaphorDensity === m
                          ? "bg-white text-stone-900 shadow-xs"
                          : "text-stone-500 hover:text-stone-800"
                      }`}
                    >
                      {m}
                    </button>
                  )
                )}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                Subchapters (Scales With Length)
              </label>
              <select
                value={settings.subchapterCount}
                onChange={(e) =>
                  update("subchapterCount", Number(e.target.value))
                }
                className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-800 focus:border-amber-600 focus:outline-none"
              >
                <option value={0}>
                  Auto ({subchapterMeta.recommended} subchapters for {settings.targetPages} pgs)
                </option>
                {subchapterMeta.options.map((cnt) => (
                  <option key={cnt} value={cnt}>
                    {cnt} Subchapters ({chapter.number}.1–{chapter.number}.{cnt})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1.5">
                {isA0 ? "Language to Learn (A0)" : "Language"}
              </label>
              <select
                value={
                  availableLanguages.includes(
                    settings.language as (typeof TOP_LANGUAGES)[number]
                  )
                    ? settings.language
                    : availableLanguages[0]
                }
                onChange={(e) => update("language", e.target.value)}
                className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-800 focus:border-amber-600 focus:outline-none"
              >
                {availableLanguages.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.askFollowUpQuestions}
                onChange={(e) =>
                  update("askFollowUpQuestions", e.target.checked)
                }
                className="h-4 w-4 rounded accent-amber-700"
              />
              <span>Ask 3–4 Tailoring Follow-Up Questions Before Generating JSON</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.includeCodeBlocks}
                onChange={(e) => update("includeCodeBlocks", e.target.checked)}
                className="h-4 w-4 rounded accent-amber-700"
              />
              <span>Include Code Boxes & Syntax Walkthroughs</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.includeMathLatex}
                onChange={(e) => update("includeMathLatex", e.target.checked)}
                className="h-4 w-4 rounded accent-amber-700"
              />
              <span>Prioritize Formal Math, Matrices & Proofs (LaTeX / KaTeX)</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.includeKeyTakeaways}
                onChange={(e) =>
                  update("includeKeyTakeaways", e.target.checked)
                }
                className="h-4 w-4 rounded accent-amber-700"
              />
              <span>Include Key Takeaways at chapter end</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.includeReflectionPrompts}
                onChange={(e) =>
                  update("includeReflectionPrompts", e.target.checked)
                }
                className="h-4 w-4 rounded accent-amber-700"
              />
              <span>Include Reflection Questions</span>
            </label>
          </div>

          <div className="mt-3">
            <input
              type="text"
              value={settings.customNote}
              onChange={(e) => update("customNote", e.target.value)}
              placeholder="Optional custom note for the AI (e.g., 'Use plenty of real historical examples' or 'Keep dialogue lively')"
              className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2 text-xs text-stone-800 placeholder:text-stone-400 focus:border-amber-600 focus:bg-white focus:outline-none"
            />
          </div>
        </section>

        {/* STEP 2: Copy / Download Generator Prompt */}
        <section className="rounded-3xl border border-stone-200/90 bg-white/90 p-5 sm:p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-reader-editorial text-xl font-bold text-stone-900">
                2. Copy or Download Your Prompt
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Paste this into ChatGPT, Claude, or Gemini—it will return a
                ready-to-read Narrata JSON chapter.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleCopyPrompt}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-700 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-amber-800 active:scale-[0.98] transition"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copy Prompt</span>
                  </>
                )}
              </button>

              <button
                onClick={handleDownloadPrompt}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-stone-800 hover:bg-stone-50 transition"
              >
                <Download className="h-4 w-4" />
                <span>Download .txt</span>
              </button>

              <button
                onClick={() => setShowPreview((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 transition"
              >
                {showPreview ? (
                  <>
                    <EyeOff className="h-4 w-4" />
                    <span>Hide</span>
                  </>
                ) : (
                  <>
                    <Eye className="h-4 w-4" />
                    <span>Preview</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {showPreview && (
            <pre className="mt-4 max-h-72 overflow-auto rounded-2xl border border-stone-200 bg-stone-950 p-4 text-[11px] leading-relaxed text-amber-100/90 whitespace-pre-wrap font-mono">
              {generatedPrompt}
            </pre>
          )}
        </section>

        {/* STEP 3: Upload or Paste AI JSON */}
        <section className="rounded-3xl border border-stone-200/90 bg-white/90 p-5 sm:p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-reader-editorial text-xl font-bold text-stone-900">
                3. Paste or Upload Chapter JSON
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Auto-cleans markdown code fences and minor formatting quirks.
              </p>
            </div>

            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,.txt,application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file);
                }}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100 transition"
              >
                <Upload className="h-4 w-4" />
                <span>Upload .json File</span>
              </button>
            </div>
          </div>

          <textarea
            value={rawJson}
            onChange={(e) => validateRawInput(e.target.value)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files?.[0];
              if (file) handleFileUpload(file);
            }}
            rows={7}
            placeholder='Paste the AI JSON response here (or drop a .json file)...'
            className="mt-3 w-full rounded-2xl border border-stone-300 bg-stone-50/70 p-4 font-mono text-xs text-stone-800 placeholder:text-stone-400 focus:border-amber-600 focus:bg-white focus:outline-none"
          />

          {parseError && (
            <div className="mt-3 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{parseError}</span>
            </div>
          )}

          {validatedChapter && (
            <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/75 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                    <FileJson className="h-4 w-4" />
                    <span>Valid Narrata Chapter Ready!</span>
                  </div>
                  <p className="mt-1 text-xs text-emerald-800">
                    &ldquo;{validatedChapter.chapterTitle}&rdquo; ·{" "}
                    {validatedWords.toLocaleString()} words ·{" "}
                    {validatedChapter.blocks.length} blocks · Voice:{" "}
                    <strong>{validatedChapter.narratorStyle}</strong>
                  </p>
                  {parseWarnings.length > 0 && (
                    <p className="mt-1 text-[11px] text-amber-800">
                      {parseWarnings.join(" ")}
                    </p>
                  )}
                </div>

                <button
                  onClick={() => onLaunchChapter(validatedChapter, saveToDevice)}
                  className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-5 py-3 text-sm font-semibold text-amber-50 shadow-sm hover:bg-stone-800 active:scale-[0.98] transition"
                >
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  <span>Open in Kindle Reader</span>
                </button>
              </div>

              <label className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-emerald-950 cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveToDevice}
                  onChange={(e) => setSaveToDevice(e.target.checked)}
                  className="h-4 w-4 rounded accent-emerald-700"
                />
                <span>
                  Save chapter in tablet browser storage for offline reading
                  (deletable anytime)
                </span>
              </label>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
