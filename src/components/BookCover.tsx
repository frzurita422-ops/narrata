"use client";

import React from "react";
import { BookItem } from "@/types/narrata";

interface BookCoverProps {
  book: BookItem;
  size?: "sm" | "md" | "lg";
  completedCount?: number;
  className?: string;
}

export function BookCover({
  book,
  size = "md",
  completedCount = 0,
  className = "",
}: BookCoverProps) {
  const [bg, accent, text] = book.coverPalette;
  const totalChapters = book.chapters.length;
  const pct =
    totalChapters > 0 ? Math.round((completedCount / totalChapters) * 100) : 0;

  const sizeClasses =
    size === "sm"
      ? "aspect-[2/3] p-2.5 rounded-r-md rounded-l-[2px]"
      : size === "lg"
      ? "aspect-[2/3] p-5 rounded-r-xl rounded-l-[4px]"
      : "aspect-[2/3] p-3.5 rounded-r-lg rounded-l-[3px]";

  const titleClasses =
    size === "sm"
      ? "text-[11px] leading-tight font-bold"
      : size === "lg"
      ? "text-xl sm:text-2xl leading-snug font-bold"
      : "text-sm leading-snug font-bold";

  const bylineClasses =
    size === "sm"
      ? "text-[8px]"
      : size === "lg"
      ? "text-xs"
      : "text-[10px]";

  const categoryClasses =
    size === "sm"
      ? "text-[7px]"
      : size === "lg"
      ? "text-[10px]"
      : "text-[8px]";

  return (
    <div
      className={`relative overflow-hidden select-none shadow-md transition-transform duration-200 flex flex-col justify-between ${sizeClasses} ${className}`}
      style={{
        backgroundColor: bg,
        color: text,
        boxShadow:
          "0 8px 20px -6px rgba(0,0,0,0.38), inset -1px 0 0 rgba(255,255,255,0.12)",
      }}
    >
      {/* Spine shadow & light sheen */}
      <div className="pointer-events-none absolute inset-0 book-cover-spine" />
      <div className="pointer-events-none absolute inset-0 book-cover-sheen" />

      {/* Cover Style Decorative Geometry (Zero Images) */}
      {book.coverStyle === "classic-band" && (
        <>
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-1.5"
            style={{ backgroundColor: accent }}
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1.5"
            style={{ backgroundColor: accent }}
          />
        </>
      )}

      {book.coverStyle === "spine-accent" && (
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-2"
          style={{ backgroundColor: accent }}
        />
      )}

      {book.coverStyle === "arch-frame" && (
        <div
          className="pointer-events-none absolute inset-2.5 rounded-t-full border opacity-35"
          style={{ borderColor: accent }}
        />
      )}

      {book.coverStyle === "ruled-ledger" && (
        <div
          className="pointer-events-none absolute inset-2 border opacity-30"
          style={{ borderColor: accent }}
        />
      )}

      {book.coverStyle === "bold-block" && (
        <div
          className="pointer-events-none absolute -right-6 -bottom-6 h-24 w-24 rounded-full opacity-20"
          style={{ backgroundColor: accent }}
        />
      )}

      {/* Top Tag */}
      <div className="relative z-10 flex items-center justify-between gap-1 pl-1.5">
        <span
          className={`uppercase tracking-[0.14em] font-semibold opacity-80 truncate ${categoryClasses}`}
          style={{ color: accent }}
        >
          {book.category.split("&")[0].trim()}
        </span>
        {pct > 0 && (
          <span
            className="shrink-0 rounded-full px-1.5 py-0.5 text-[8px] font-bold"
            style={{
              backgroundColor: accent,
              color: "#111827",
            }}
          >
            {pct}%
          </span>
        )}
      </div>

      {/* Center Title Block */}
      <div className="relative z-10 my-auto pl-1.5 pr-0.5">
        <div
          className="mb-2 h-[2px] w-7 rounded-full opacity-80"
          style={{ backgroundColor: accent }}
        />
        <h3 className={`font-reader-editorial tracking-tight line-clamp-4 ${titleClasses}`}>
          {book.title}
        </h3>
        {size === "lg" && (
          <p className="mt-2 text-xs opacity-80 line-clamp-2 leading-relaxed">
            {book.subtitle}
          </p>
        )}
      </div>

      {/* Bottom Byline + Progress Rule */}
      <div className="relative z-10 pl-1.5">
        <p className={`truncate opacity-75 font-medium ${bylineClasses}`}>
          {book.byline}
        </p>
        {pct > 0 && (
          <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-black/30">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${pct}%`, backgroundColor: accent }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
