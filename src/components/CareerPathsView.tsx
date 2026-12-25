"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Circle,
  Compass,
  GraduationCap,
} from "lucide-react";
import {
  CAREER_DOMAINS,
  CAREER_PATHS,
  CareerDomain,
  CareerPath,
} from "@/data/careerPaths";
import { BOOK_BY_ID } from "@/data/books";
import { BookItem, UserLibraryState } from "@/types/narrata";

interface CareerPathsViewProps {
  state: UserLibraryState;
  onSelectBook: (book: BookItem) => void;
  onToggleBookComplete: (bookId: string) => void;
}

export function CareerPathsView({
  state,
  onSelectBook,
  onToggleBookComplete,
}: CareerPathsViewProps) {
  const [selectedDomain, setSelectedDomain] = useState<CareerDomain | "All">(
    "All"
  );
  const [activePathId, setActivePathId] = useState<string | null>(null);

  const activePath: CareerPath | null = useMemo(
    () => CAREER_PATHS.find((p) => p.id === activePathId) ?? null,
    [activePathId]
  );

  const filteredPaths = useMemo(() => {
    if (selectedDomain === "All") return CAREER_PATHS;
    return CAREER_PATHS.filter((p) => p.domain === selectedDomain);
  }, [selectedDomain]);

  const isBookDone = (bookId: string): boolean => {
    if (state.completedBooks[bookId]) return true;
    const b = BOOK_BY_ID[bookId];
    if (!b) return false;
    return b.chapters.every((ch) =>
      Boolean(state.completedChapters[`${bookId}::${ch.number}`])
    );
  };

  if (activePath) {
    const allBookIds = activePath.stages.flatMap((s) => s.bookIds);
    const doneCount = allBookIds.filter((id) => isBookDone(id)).length;
    const pct = Math.round((doneCount / Math.max(1, allBookIds.length)) * 100);

    return (
      <div className="max-w-5xl mx-auto">
        <button
          onClick={() => setActivePathId(null)}
          className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All {CAREER_PATHS.length} Career Paths</span>
        </button>

        {/* Path Hero */}
        <div className="mt-4 rounded-3xl border border-stone-200 bg-white/90 p-5 sm:p-7 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-full px-3 py-0.5 text-[11px] font-bold text-white"
              style={{ backgroundColor: activePath.accentColor }}
            >
              {activePath.domain}
            </span>
            <span className="text-xs font-semibold text-stone-500">
              {activePath.totalBooks} Standardized Curriculum Books · 4 Stages
            </span>
          </div>

          <h2 className="mt-2 font-reader-editorial text-2xl sm:text-3xl font-bold text-stone-900">
            {activePath.title}
          </h2>
          <p className="mt-1 text-sm font-medium text-stone-600">
            {activePath.roleSubtitle}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-stone-700">
            {activePath.overview}
          </p>

          <div className="mt-5 pt-4 border-t border-stone-200">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-700">
              <span>
                Career Path Progress: {doneCount} of {allBookIds.length} books
                completed
              </span>
              <span className="text-amber-800">{pct}%</span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-stone-200">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${pct}%`,
                  backgroundColor: activePath.accentColor,
                }}
              />
            </div>
          </div>
        </div>

        {/* 4 Stages */}
        <div className="mt-6 space-y-6">
          {activePath.stages.map((stage) => {
            const stageDone = stage.bookIds.filter((id) =>
              isBookDone(id)
            ).length;
            return (
              <section
                key={stage.stageNumber}
                className="rounded-3xl border border-stone-200 bg-white/85 p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200/80">
                  <div>
                    <h3 className="font-reader-editorial text-lg font-bold text-stone-900">
                      {stage.title}
                    </h3>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {stage.description}
                    </p>
                  </div>
                  <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-bold text-stone-700">
                    {stageDone} / {stage.bookIds.length} Done
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {stage.bookIds.map((bookId, idx) => {
                    const book = BOOK_BY_ID[bookId];
                    if (!book) return null;
                    const done = isBookDone(bookId);

                    return (
                      <div
                        key={bookId}
                        className={`flex items-start gap-3 rounded-2xl border p-3.5 transition ${
                          done
                            ? "border-emerald-200 bg-emerald-50/50"
                            : "border-stone-200 bg-white hover:border-amber-400"
                        }`}
                      >
                        <button
                          onClick={() => onToggleBookComplete(bookId)}
                          title={
                            done
                              ? "Mark book incomplete"
                              : "Mark book completed"
                          }
                          className="mt-0.5 shrink-0 text-stone-400 hover:text-emerald-600 transition"
                        >
                          {done ? (
                            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                          ) : (
                            <Circle className="h-5 w-5" />
                          )}
                        </button>

                        <button
                          onClick={() => onSelectBook(book)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-500">
                            <span>Book {idx + 1}</span>
                            <span>·</span>
                            <span>{book.chapters.length} Chapters</span>
                          </div>
                          <h4 className="mt-0.5 text-sm font-bold text-stone-900 leading-snug hover:text-amber-800">
                            {book.title}
                          </h4>
                          <p className="mt-0.5 text-xs text-stone-500 line-clamp-1">
                            {book.subtitle}
                          </p>
                        </button>

                        <button
                          onClick={() => onSelectBook(book)}
                          className="shrink-0 self-center rounded-xl bg-stone-100 p-2 text-stone-600 hover:bg-amber-100 hover:text-amber-900 transition"
                          aria-label={`Open ${book.title}`}
                        >
                          <BookOpen className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    );
  }

  // Career Paths Directory
  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-5 rounded-3xl border border-stone-200 bg-white/85 p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-amber-700" />
              <h2 className="font-reader-editorial text-xl font-bold text-stone-900">
                Structured Career Paths ({CAREER_PATHS.length} Modern Tracks)
              </h2>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-stone-600">
              Follow a step-by-step reading roadmap of 40 standardized books per
              career—from Foundations to State-of-the-Art mastery—and check off
              each volume as you go.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
            <Compass className="h-3.5 w-3.5" />
            1,000 Curriculum Books
          </span>
        </div>

        {/* Domain Filter Pills */}
        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedDomain("All")}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              selectedDomain === "All"
                ? "bg-stone-900 text-amber-50"
                : "border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
            }`}
          >
            All Domains ({CAREER_PATHS.length})
          </button>
          {CAREER_DOMAINS.map((dom) => (
            <button
              key={dom}
              onClick={() => setSelectedDomain(dom)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                selectedDomain === dom
                  ? "bg-stone-900 text-amber-50"
                  : "border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
              }`}
            >
              {dom}
            </button>
          ))}
        </div>
      </div>

      {/* Career Path Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPaths.map((path) => {
          const allIds = path.stages.flatMap((s) => s.bookIds);
          const done = allIds.filter((id) => isBookDone(id)).length;
          const pct = Math.round((done / Math.max(1, allIds.length)) * 100);

          return (
            <button
              key={path.id}
              onClick={() => {
                setActivePathId(path.id);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="group flex flex-col justify-between rounded-3xl border border-stone-200/90 bg-white/90 p-5 text-left shadow-xs hover:border-amber-500 hover:shadow-md transition"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white"
                    style={{ backgroundColor: path.accentColor }}
                  >
                    {path.domain}
                  </span>
                  <ChevronRight className="h-4 w-4 text-stone-400 group-hover:translate-x-0.5 group-hover:text-amber-700 transition" />
                </div>

                <h3 className="mt-3 font-reader-editorial text-lg font-bold text-stone-900 group-hover:text-amber-900">
                  {path.title}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-stone-500">
                  {path.roleSubtitle}
                </p>
                <p className="mt-2.5 text-xs leading-relaxed text-stone-600 line-clamp-2">
                  {path.overview}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-stone-100">
                <div className="flex items-center justify-between text-[11px] font-semibold text-stone-600">
                  <span>
                    {done} / {path.totalBooks} books completed
                  </span>
                  <span>{pct}%</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-stone-200">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: path.accentColor,
                    }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
