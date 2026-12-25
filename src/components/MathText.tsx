"use client";

import React, { useMemo } from "react";
import katex from "katex";
import { ChapterHighlight, HighlightColor } from "@/types/narrata";

interface MathTextProps {
  text: string;
  className?: string;
  highlights?: ChapterHighlight[];
  isDark?: boolean;
  onClickHighlight?: (highlight: ChapterHighlight) => void;
}

function getMarkClass(color: HighlightColor, isDark: boolean): string {
  if (isDark) {
    return {
      amber: "bg-amber-400/30 text-inherit rounded px-0.5 cursor-pointer border-b border-amber-400/70",
      sage: "bg-emerald-400/30 text-inherit rounded px-0.5 cursor-pointer border-b border-emerald-400/70",
      sky: "bg-sky-400/30 text-inherit rounded px-0.5 cursor-pointer border-b border-sky-400/70",
      rose: "bg-rose-400/30 text-inherit rounded px-0.5 cursor-pointer border-b border-rose-400/70",
    }[color];
  }
  return {
    amber: "bg-amber-300/65 text-inherit rounded px-0.5 cursor-pointer border-b border-amber-500/70",
    sage: "bg-emerald-300/60 text-inherit rounded px-0.5 cursor-pointer border-b border-emerald-500/70",
    sky: "bg-sky-300/60 text-inherit rounded px-0.5 cursor-pointer border-b border-sky-500/70",
    rose: "bg-rose-300/60 text-inherit rounded px-0.5 cursor-pointer border-b border-rose-500/70",
  }[color];
}

function renderTextWithHighlights(
  text: string,
  highlights: ChapterHighlight[],
  isDark: boolean,
  onClickHighlight?: (h: ChapterHighlight) => void
): React.ReactNode {
  if (!highlights || highlights.length === 0 || !text) {
    return text;
  }

  // Find non-overlapping ranges for all matching highlight excerpts in this text segment
  const matches: Array<{
    start: number;
    end: number;
    highlight: ChapterHighlight;
  }> = [];

  for (const h of highlights) {
    const excerpt = h.excerpt?.trim();
    if (!excerpt) continue;
    let idx = text.indexOf(excerpt);
    if (idx === -1) {
      idx = text.toLowerCase().indexOf(excerpt.toLowerCase());
    }
    if (idx !== -1) {
      matches.push({ start: idx, end: idx + excerpt.length, highlight: h });
    }
  }

  if (matches.length === 0) return text;

  matches.sort((a, b) => a.start - b.start || b.end - a.end);

  const nodes: React.ReactNode[] = [];
  let cursor = 0;

  for (let i = 0; i < matches.length; i++) {
    const m = matches[i];
    if (m.start < cursor) continue; // skip overlapping match
    if (m.start > cursor) {
      nodes.push(
        <React.Fragment key={`t-${cursor}`}>
          {text.slice(cursor, m.start)}
        </React.Fragment>
      );
    }
    nodes.push(
      <mark
        key={`h-${m.highlight.id}-${m.start}`}
        onClick={(e) => {
          e.stopPropagation();
          onClickHighlight?.(m.highlight);
        }}
        title={m.highlight.note ? `Note: ${m.highlight.note}` : "Tap to edit highlight"}
        className={getMarkClass(m.highlight.color, isDark)}
      >
        {text.slice(m.start, m.end)}
      </mark>
    );
    cursor = m.end;
  }

  if (cursor < text.length) {
    nodes.push(
      <React.Fragment key={`t-end-${cursor}`}>
        {text.slice(cursor)}
      </React.Fragment>
    );
  }

  return nodes;
}

/**
 * Renders plain prose mixed with inline `$...$` and display `$$...$$` LaTeX math
 * AND exact-phrase inline `<mark>` highlights using local bundled KaTeX.
 */
export function MathText({
  text,
  className = "",
  highlights = [],
  isDark = false,
  onClickHighlight,
}: MathTextProps) {
  const parts = useMemo(() => {
    if (!text) return [];
    const regex = /(\$\$[\s\S]+?\$\$|\$(?:\\.|[^$\n])+?\$)/g;
    const tokens: Array<{ kind: "text" | "inline" | "display"; value: string }> =
      [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        tokens.push({
          kind: "text",
          value: text.slice(lastIndex, match.index),
        });
      }
      const raw = match[0];
      if (raw.startsWith("$$") && raw.endsWith("$$")) {
        tokens.push({
          kind: "display",
          value: raw.slice(2, -2).trim(),
        });
      } else {
        tokens.push({
          kind: "inline",
          value: raw.slice(1, -1).trim(),
        });
      }
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
      tokens.push({ kind: "text", value: text.slice(lastIndex) });
    }
    return tokens;
  }, [text]);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (part.kind === "text") {
          return (
            <React.Fragment key={idx}>
              {renderTextWithHighlights(
                part.value,
                highlights,
                isDark,
                onClickHighlight
              )}
            </React.Fragment>
          );
        }
        const html = katex.renderToString(part.value, {
          displayMode: part.kind === "display",
          throwOnError: false,
          strict: false,
          trust: false,
        });
        if (part.kind === "display") {
          return (
            <span
              key={idx}
              className="my-3 block overflow-x-auto py-1 text-center"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        return (
          <span
            key={idx}
            className="inline-block align-baseline px-0.5"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      })}
    </span>
  );
}

export function DisplayMathBlock({
  latex,
  label,
}: {
  latex: string;
  label?: string;
}) {
  const html = useMemo(() => {
    const cleaned = latex
      .trim()
      .replace(/^\$\$/, "")
      .replace(/\$\$$/, "")
      .trim();
    return katex.renderToString(cleaned, {
      displayMode: true,
      throwOnError: false,
      strict: false,
      trust: false,
    });
  }, [latex]);

  return (
    <div className="relative my-5 overflow-x-auto rounded-2xl border border-stone-400/25 bg-black/[0.03] px-4 py-4 text-center">
      <div dangerouslySetInnerHTML={{ __html: html }} />
      {label && (
        <span className="mt-1.5 block text-right font-sans text-[11px] font-medium opacity-60">
          ({label})
        </span>
      )}
    </div>
  );
}
